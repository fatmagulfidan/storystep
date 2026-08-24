import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { levelName, normalizeWord } from '../lib/format';
import { speak, speechAvailable, stopSpeaking } from '../lib/speech';
import Loading from '../components/Loading.jsx';

// Leading punctuation, the word itself, trailing punctuation.
const WORD_PARTS = /^([^\p{L}]*)(.*?)([^\p{L}]*)$/u;

const POPOVER_WIDTH = 320;
const POPOVER_HEIGHT = 200;

function Popover({ entry, anchor, saved, onSave, onClose }) {
  // The card opens under the word and flips above it near the bottom of the
  // window; the little arrow always points back at the word that was tapped.
  const { style, side, arrow } = useMemo(() => {
    const width = Math.min(POPOVER_WIDTH, window.innerWidth - 32);
    const centre = anchor.left + anchor.width / 2;
    const left = Math.min(Math.max(16, centre - width / 2), window.innerWidth - width - 16);
    const above = anchor.bottom + POPOVER_HEIGHT > window.innerHeight;
    return {
      side: above ? 'above' : 'below',
      arrow: `${Math.min(Math.max(18, centre - left), width - 18)}px`,
      style: above
        ? { left, bottom: window.innerHeight - anchor.top + 10, width }
        : { left, top: anchor.bottom + 10, width },
    };
  }, [anchor]);

  return (
    <div className={`popover ${side}`} style={{ ...style, '--arrow': arrow }} role="dialog">
      <div className="head">
        <span className="term">{entry.word}</span>
        <button className="btn icon" onClick={onClose} aria-label="Kapat">✕</button>
      </div>
      <p className="tr" style={{ margin: '0 0 .25rem' }}>{entry.translation_tr}</p>
      <p className="def" style={{ margin: '0 0 .25rem' }}>{entry.definition_en}</p>
      {entry.example && <p className="ex" style={{ margin: '0 0 .3rem' }}>{entry.example}</p>}
      <div className="row" style={{ gap: '.45rem', marginTop: '.55rem' }}>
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
  const [scrolled, setScrolled] = useState(0);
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

  // How far down the page they are, shown as a bar under the title.
  useEffect(() => {
    function onScroll() {
      const max = document.body.scrollHeight - window.innerHeight;
      setScrolled(max > 0 ? Math.min(100, Math.round((window.scrollY / max) * 100)) : 100);
    }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => window.removeEventListener('scroll', onScroll);
  }, [data]);

  // Closing on any outside click keeps one card open at a time.
  useEffect(() => {
    if (!selected) return undefined;
    function onDown(e) {
      if (!e.target.closest('.popover') && !e.target.closest('.word')) setSelected(null);
    }
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [selected]);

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
        setSelected({ entry, key, anchor: event.currentTarget.getBoundingClientRect() });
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
      <div className="reader-head spread">
        <div>
          <h1>{text.cover_emoji} {text.title}</h1>
          <div className="row" style={{ gap: '.5rem' }}>
            <span className={`badge ${text.cefr_level}`}>{levelName(text.cefr_level)}</span>
            <span className="small muted">{text.word_count} kelime · ~{text.est_minutes} dk</span>
          </div>
        </div>
        {speechAvailable && (
          <button className="btn ghost" onClick={readAloud}>
            {reading ? '⏹ Dur' : '▶️ Bana oku'}
          </button>
        )}
      </div>

      <div className="readprogress" aria-hidden="true">
        <i style={{ width: `${scrolled}%` }} />
      </div>

      <p className="hint">
        👆 Bilmediğin kelimeye dokun — <strong>altı çizili</strong> kelimelerin anlamı ve Türkçesi var.
      </p>

      <article className="reader-body">
        {paragraphs.map((paragraph, pi) => (
          <p key={pi}>
            {paragraph.split(/(\s+)/).map((token, ti) => {
              if (!token.trim()) return token;

              // Quotes and full stops stay outside the tappable span, so a
              // highlighted word never drags its punctuation along with it.
              const [, before, word, after] = token.match(WORD_PARTS);
              if (!word) return token;

              const key = normalizeWord(word);
              const classes = ['word'];
              if (glossary.has(key)) classes.push('glossed');
              if (savedWords.has(key)) classes.push('saved');
              if (selected?.key === key) classes.push('active');
              return (
                <Fragment key={ti}>
                  {before}
                  <span
                    className={classes.join(' ')}
                    onClick={(e) => onWordClick(e, word)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => e.key === 'Enter' && onWordClick(e, word)}
                  >
                    {word}
                  </span>
                  {after}
                </Fragment>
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
        <span className="timer">
          ⏱ {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
          {savedWords.size > 0 && (
            <span className="muted small" style={{ marginLeft: '.7rem' }}>
              · {savedWords.size} kelime kaydettin
            </span>
          )}
        </span>
        <button className="btn" onClick={finish}>Bitirdim, soruları göster →</button>
      </div>

      {text.source !== 'original' && (
        <p className="small muted center" style={{ marginTop: '1.2rem' }}>Kaynak: {text.source}</p>
      )}
    </div>
  );
}
