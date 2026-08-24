import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { levelName } from '../lib/format';
import { useAuth } from '../lib/auth.jsx';
import Loading from '../components/Loading.jsx';

const KEYS = ['A', 'B', 'C', 'D', 'E'];

function ScoreRing({ score, total }) {
  const radius = 38;
  const circumference = 2 * Math.PI * radius;
  const ratio = total ? score / total : 0;
  return (
    <div className="ring">
      <svg width="88" height="88" aria-hidden="true">
        <circle className="track" cx="44" cy="44" r={radius} fill="none" strokeWidth="9" />
        <circle
          className="fill" cx="44" cy="44" r={radius} fill="none" strokeWidth="9"
          strokeDasharray={circumference}
          strokeDashoffset={circumference * (1 - ratio)}
        />
      </svg>
      <span className="label">{score}/{total}</span>
    </div>
  );
}

export default function Quiz() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { setProfile } = useAuth();
  const [data, setData] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [result, setResult] = useState(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/library/${slug}`)
      .then((d) => {
        setData(d);
        setAnswers(new Array(d.questions.length).fill(null));
      })
      .catch((err) => setError(err.message));
  }, [slug]);

  async function submit() {
    setBusy(true);
    setError('');
    try {
      const res = await api('/reading/quiz', {
        method: 'POST',
        body: { textId: data.text.id, sessionId: location.state?.sessionId, answers },
      });
      setResult(res);
      if (res.profile) setProfile(res.profile);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (error && !data) return <p className="error">{error}</p>;
  if (!data) return <Loading />;

  const answered = answers.filter((a) => a !== null).length;
  const complete = answered === answers.length;
  const perfect = result && result.attempt.score === result.attempt.total;

  return (
    <div className="reader stack">
      <div>
        <h1 style={{ marginBottom: '.2rem' }}>{data.text.cover_emoji} {data.text.title}</h1>
        {!result && (
          <p className="muted small" style={{ margin: 0 }}>
            Hikâyeyi anladın mı? {answered}/{answers.length} soru cevaplandı.
          </p>
        )}
      </div>

      {result && (
        <div className={`scorecard ${perfect ? 'perfect' : ''}`}>
          <ScoreRing score={result.attempt.score} total={result.attempt.total} />
          <div style={{ flex: 1, minWidth: '12rem' }}>
            <h2 style={{ margin: 0 }}>
              {perfect ? 'Hepsi doğru! 🎉' : `${result.attempt.score} doğru cevap`}
            </h2>
            <p className="small muted" style={{ margin: '.2rem 0 0' }}>
              {perfect
                ? 'Harikasın — bu metni tam anlamışsın.'
                : 'Aşağıda yeşil olanlar doğru cevaplar. Yanlışlarını hikâyede bulabilirsin.'}
            </p>
            {result.promoted && (
              <p className="small" style={{ margin: '.5rem 0 0', fontWeight: 800 }}>
                🎓 Yeni seviyen: <strong>{levelName(result.profile.cefr_level)}</strong> — kütüphanende
                yeni metinler açıldı.
              </p>
            )}
          </div>
        </div>
      )}

      {error && <p className="error">{error}</p>}

      {data.questions.map((q, qi) => {
        const outcome = result?.results[qi];
        return (
          <div className="card" key={q.id}>
            <h3>{qi + 1}. {q.prompt}</h3>
            {q.options.map((option, oi) => {
              const classes = ['option'];
              if (result) {
                if (oi === outcome.correctIndex) classes.push('right');
                else if (oi === outcome.given) classes.push('wrong');
              } else if (answers[qi] === oi) {
                classes.push('picked');
              }
              return (
                <button
                  key={oi}
                  className={classes.join(' ')}
                  disabled={Boolean(result)}
                  onClick={() => {
                    const next = [...answers];
                    next[qi] = oi;
                    setAnswers(next);
                  }}
                >
                  <span className="key">{KEYS[oi]}</span>
                  <span>{option}</span>
                </button>
              );
            })}
          </div>
        );
      })}

      {result ? (
        <div className="row">
          <button className="btn" onClick={() => navigate('/app/library')}>Yeni bir metin seç</button>
          <Link className="btn ghost" to={`/app/read/${slug}`}>Hikâyeyi tekrar oku</Link>
          <Link className="btn ghost" to="/app/words">Kelimelerime bak</Link>
        </div>
      ) : (
        <button className="btn block" onClick={submit} disabled={!complete || busy}>
          {busy ? 'Kontrol ediliyor…' : complete ? 'Cevaplarımı gönder' : `${answers.length - answered} soru kaldı`}
        </button>
      )}
    </div>
  );
}
