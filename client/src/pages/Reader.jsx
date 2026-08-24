import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { levelName, normalizeWord } from '../lib/format';
import { speak, speechAvailable, stopSpeaking } from '../lib/speech';
import Loading from '../components/Loading.jsx';

function Popover({ entry, anchor, saved, onSave, onClose }) {
  // Keep the card on screen: it opens under the word, but flips above when the
  // word is near the bottom of the window.
  const style = useMemo(() => {
    if (!anchor) return {};
    const width = Math.min(320, window.innerWidth - 32);
    const left = Math.min(
      Math.max(16, anchor.left + anchor.width / 2 - width / 2),
      window.innerWidth - width - 16
    );
    const openUpwards = anchor.bottom + 190 > window.innerHeight;
    return openUpwards
      ? { left, bottom: window.innerHeight - anchor.top + 8, width }
      : { left, top: anchor.bottom + 8, width };
  }, [anchor]);

  return (
    <div className="popover" style={style} role="dialog">
      <div className="head">
        <strong style={{ fontSize: '1.2rem' }}>{entry.word}</strong>
        <button className="btn link small" onClick={onClose} aria-label="Kapat">✕</button>
      </div>
      <p className="tr" style={{ margin: '.2rem 0' }}>{entry.translation_tr}</p>
      <p className="small" style={{ margin: '.2rem 0' }}>{entry.definition_en}</p>
      {entry.example && (
        <p className="small muted" style={{ margin: '.2rem 0' }}><em>{entry.example}</em></p>
      )}
      <div className="row" style={{ marginTop: '.6rem' }}>
        {speechAvailable && (
          <button className="btn ghost small" onClick={() => speak(entry.word, { rate: 0.8 })}>
            🔊 Dinle
          </button>
        )}
        <button className="btn small mint" onClick={onSave} disabled={saved}>
          {saved ? '✓ Defterimde' : '+ Deftere ekle'}
        </button>
      </div>
    </div>
  );
}

export default function Reader() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const [data, setData] = useState(null);
  const [session, setSession] = useState(null);
  const [selected, setSelected] = useState(null);
  const [savedWords, setSavedWords] = useState(new Set());
  const [seconds, setSeconds] = useState(0);
  const [reading, setReading] = useState(false);
  const [error, setError] = useState('');
  const startedAt = useRef(Date.now());

  useEffect(() => {
    let cancelled = false;
    api(`/library/${slug}`)
      .then(async (text) => {
        if (cancelled) return;
        setData(text);
        const s = await api('/reading/sessions', { method: 'POST', body: { textId: text.text.id } });
        if (!cancelled) {
          setSession(s.session);
          startedAt.current = Date.now();
        }
      })
      .catch((err) => !cancelled && setError(err.message));
    return () => {
      cancelled = true;
      stopSpeaking();
    };
  }, [slug]);

  // The timer is what turns into words-per-minute when the child finishes.
  useEffect(() => {
    const id = setInterval(
      () => setSeconds(Math.round((Date.now() - startedAt.current) / 1000)),
      1000
    );
    return () => clearInterval(id);
  }, []);

  const glossary = useMemo(() => {
    const map = new Map();
    (data?.glossary || []).forEach((g) => map.set(normalizeWord(g.word), g));
    // Multi-word entries like "finish line" are also reachable by their first word.
    (data?.glossary || []).forEach((g) => {
      const parts = g.word.split(' ');
      if (parts.length > 1) map.set(normalizeWord(parts[0]), g);
    });
    return map;
  }, [data]);

  const onWordClick = useCallback(
    (event, raw) => {
      const key = normalizeWord(raw);
      const entry = glossary.get(key);
      if (entry) {
        setSelected({ entry, anchor: event.currentTarget.getBoundingClientRect() });
      } else if (speechAvailable) {
        // No glossary entry: at least let the child hear the word.
        speak(raw.replace(/[^A-Za-z' ]/g, ''), { rate: 0.8 });
      }
    },
    [glossary]
  );

  async function saveWord() {
    const entry = selected.entry;
    try {
      await api('/wordbank', {
        method: 'POST',
        body: {
          word: entry.word,
          definitionEn: entry.definition_en,
          translationTr: entry.translation_tr,
          textId: data.text.id,
        },
      });
      setSavedWords(new Set(savedWords).add(normalizeWord(entry.word)));
    } catch (err) {
      setError(err.message);
    }
  }

  function readAloud() {
    if (reading) {
      stopSpeaking();
      setReading(false);
      return;
    }
    setReading(true);
    speak(data.text.body, { rate: 0.85, onEnd: () => setReading(false) });
  }

  async function finish() {
    stopSpeaking();
    try {
      if (session) {
        await api(`/reading/sessions/${session.id}/finish`, {
          method: 'POST',
          body: {
            durationSeconds: Math.max(5, Math.round((Date.now() - startedAt.current) / 1000)),
          },
        });
      }
      navigate(`/app/quiz/${slug}`, { state: { sessionId: session?.id } });
    } catch (err) {
      setError(err.message);
    }
  }

  if (error) return <p className="error">{error}</p>;
  if (!data) return <Loading label="Hikâye açılıyor…" />;

  const { text } = data;
  const paragraphs = text.body.split(/\n\s*\n/);

  return (
    <div className="reader">
      <div className="spread" style={{ marginBottom: '1rem' }}>
        <div>
          <h1 style={{ marginBottom: '.2rem' }}>{text.cover_emoji} {text.title}</h1>
          <span className={`badge ${text.cefr_level}`}>{levelName(text.cefr_level)}</span>{' '}
          <span className="small muted">{text.word_count} kelime · ~{text.est_minutes} dk</span>
        </div>
        {speechAvailable && (
          <button className="btn ghost" onClick={readAloud}>
            {reading ? '⏹ Dur' : '▶️ Bana oku'}
          </button>
        )}
      </div>

      <p className="small muted">
        👆 Bilmediğin kelimeye dokun — altı çizili kelimelerin anlamı ve Türkçesi var.
      </p>

      <article className="reader-body">
        {paragraphs.map((paragraph, pi) => (
          <p key={pi}>
            {paragraph.split(/(\s+)/).map((token, ti) => {
              if (!token.trim()) return token;
              const key = normalizeWord(token);
              const classes = ['word'];
              if (glossary.has(key)) classes.push('glossed');
              if (savedWords.has(key)) classes.push('saved');
              return (
                <span
                  key={ti}
                  className={classes.join(' ')}
                  onClick={(e) => onWordClick(e, token)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && onWordClick(e, token)}
                >
                  {token}
                </span>
              );
            })}
          </p>
        ))}
      </article>

      {selected && (
        <Popover
          entry={selected.entry}
          anchor={selected.anchor}
          saved={savedWords.has(normalizeWord(selected.entry.word))}
          onSave={saveWord}
          onClose={() => setSelected(null)}
        />
      )}

      <div className="readbar spread">
        <span className="muted small">
          ⏱ {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')} okuyorsun
        </span>
        <button className="btn" onClick={finish}>Bitirdim, soruları göster →</button>
      </div>

      {text.source !== 'original' && (
        <p className="small muted center" style={{ marginTop: '1rem' }}>Kaynak: {text.source}</p>
      )}
    </div>
  );
}
