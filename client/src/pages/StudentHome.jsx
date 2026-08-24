import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth.jsx';
import BookCard from '../components/BookCard.jsx';
import Loading from '../components/Loading.jsx';

function greeting() {
  const hour = new Date().getHours();
  if (hour < 11) return 'Günaydın';
  if (hour < 18) return 'Merhaba';
  return 'İyi akşamlar';
}

export default function StudentHome() {
  const { user, profile } = useAuth();
  const navigate = useNavigate();
  const [state, setState] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    Promise.all([api('/assignments/mine'), api('/library'), api('/wordbank/review')])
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
    <div className="stack" style={{ gap: '1.6rem' }}>
      <div className="spread">
        <h1 style={{ margin: 0 }}>{greeting()} {user.displayName}! 👋</h1>
        {profile && profile.streak_days > 0 && (
          <span className="badge grey">🔥 {profile.streak_days} gündür üst üste okuyorsun</span>
        )}
      </div>

      {state.due > 0 && (
        <div className="callout">
          <div>
            <strong>{state.due} kelimen seni bekliyor</strong>
            <p className="small muted" style={{ margin: 0 }}>Hatırlıyor musun diye bakalım.</p>
          </div>
          <button className="btn mint" onClick={() => navigate('/app/words')}>Tekrar et</button>
        </div>
      )}

      {todo.length > 0 && (
        <section>
          <div className="section-head">
            <h2>📌 Öğretmeninden</h2>
            <span className="muted small">{todo.length} metin bekliyor</span>
          </div>
          <div className="grid">
            {todo.map((a) => (
              <BookCard
                key={a.id}
                text={{ ...a, id: a.text_id }}
                onOpen={open}
                footer={
                  a.due_at
                    ? `${a.class_name} · son gün ${new Date(a.due_at).toLocaleDateString('tr-TR')}`
                    : a.class_name
                }
              />
            ))}
          </div>
        </section>
      )}

      <section>
        <div className="section-head">
          <h2>📖 Senin için</h2>
          <button className="btn link small" onClick={() => navigate('/app/library')}>
            Bütün kütüphane →
          </button>
        </div>
        <div className="grid">
          {state.suggestions.map((t) => (
            <BookCard key={t.id} text={t} onOpen={open} />
          ))}
        </div>
      </section>
    </div>
  );
}
