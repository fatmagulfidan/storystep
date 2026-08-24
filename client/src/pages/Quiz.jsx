import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { levelName } from '../lib/format';
import { useAuth } from '../lib/auth.jsx';
import Loading from '../components/Loading.jsx';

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

  const complete = answers.every((a) => a !== null);

  return (
    <div className="reader stack">
      <h1>{data.text.cover_emoji} {data.text.title}</h1>
      {!result && <p className="muted">Hikâyeyi anladın mı? Bakalım.</p>}

      {result && (
        <div className={result.attempt.score === result.attempt.total ? 'notice' : 'card'}>
          <h2 style={{ margin: 0 }}>
            {result.attempt.score} / {result.attempt.total} doğru
          </h2>
          <p className="small" style={{ margin: '.3rem 0 0' }}>
            {result.attempt.score === result.attempt.total
              ? 'Hepsi doğru! Harikasın. 🎉'
              : 'Yanlışlarına bak, cevabı hikâyede bulabilirsin.'}
          </p>
          {result.promoted && (
            <p className="small" style={{ margin: '.5rem 0 0' }}>
              🎓 Yeni seviyen: <strong>{levelName(result.profile.cefr_level)}</strong> — kütüphanende
              yeni metinler açıldı.
            </p>
          )}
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
                  {option}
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
        <button className="btn" onClick={submit} disabled={!complete || busy}>
          {busy ? 'Kontrol ediliyor…' : complete ? 'Cevaplarımı gönder' : 'Bütün soruları cevapla'}
        </button>
      )}
    </div>
  );
}
