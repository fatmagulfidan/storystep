import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth.jsx';
import BookCard from '../components/BookCard.jsx';
import Loading from '../components/Loading.jsx';

export default function StudentHome() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([
      api('/assignments/mine'),
      api('/library'),
      api('/wordbank/review'),
    ])
      .then(([assignments, library, review]) =>
        setState({
          assignments: assignments.assignments,
          suggestions: library.texts.slice(0, 4),
          due: review.cards.length,
        })
      )
      .catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!state) return <Loading />;

  const open = (text) => navigate(`/app/read/${text.slug}`);
  const todo = state.assignments.filter((a) => !a.finished);

  return (
    <div className="stack">
      <div className="spread">
        <h1>Merhaba {user.displayName}! 👋</h1>
        {profile && (
          <span className="badge grey">
            🔥 {profile.streak_days} günlük seri · ⭐ {profile.xp} puan
          </span>
        )}
      </div>

      {state.due > 0 && (
        <div className="card row spread">
          <div>
            <strong>{state.due} kelimen seni bekliyor</strong>
            <p className="small muted" style={{ margin: 0 }}>Hatırlıyor musun diye bakalım.</p>
          </div>
          <button className="btn mint" onClick={() => navigate('/app/words')}>Tekrar et</button>
        </div>
      )}

      {todo.length > 0 && (
        <section>
          <h2>📌 Öğretmeninden</h2>
          <div className="grid">
            {todo.map((a) => (
              <BookCard
                key={a.id}
                text={{ ...a, id: a.text_id, word_count: '', est_minutes: a.est_minutes }}
                onOpen={open}
                footer={
                  <span className="small muted">
                    {a.class_name}
                    {a.due_at ? ` · son gün ${new Date(a.due_at).toLocaleDateString('tr-TR')}` : ''}
                  </span>
                }
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <h2>📖 Senin için</h2>
        <div className="grid">
          {state.suggestions.map((t) => (
            <BookCard key={t.id} text={t} onOpen={open} />
          ))}
        </div>
        <p style={{ marginTop: '1rem' }}>
          <button className="btn ghost" onClick={() => navigate('/app/library')}>
            Bütün kütüphaneyi gör
          </button>
        </p>
      </section>
    </div>
  );
}
