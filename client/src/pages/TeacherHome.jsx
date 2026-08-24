import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../lib/api';
import { useAuth } from '../lib/auth.jsx';
import Loading from '../components/Loading.jsx';

export default function TeacherHome() {
  const { user } = useAuth();
  const [classes, setClasses] = useState(null);
  const [name, setName] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api('/classes').then((d) => setClasses(d.classes)).catch((err) => setError(err.message));
  }, []);

  async function createClass(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      const res = await api('/classes', { method: 'POST', body: { name } });
      setClasses([...classes, { ...res.class, student_count: 0 }]);
      setName('');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  if (!classes && !error) return <Loading />;

  return (
    <div className="stack">
      <h1>Merhaba {user.displayName}</h1>
      {error && <p className="error">{error}</p>}

      <form className="card row" onSubmit={createClass}>
        <input
          className="input" style={{ flex: 1, minWidth: '12rem' }}
          value={name} onChange={(e) => setName(e.target.value)}
          placeholder="Yeni sınıf adı (ör. 4-B)" required aria-label="Yeni sınıf adı"
        />
        <button className="btn" disabled={busy}>+ Sınıf oluştur</button>
      </form>

      {classes?.length === 0 ? (
        <p className="empty">
          <span className="face">🏫</span>
          Henüz sınıfın yok. Bir sınıf oluştur, öğrencilerini ekle ve onlara sınıf kodunu ver.
        </p>
      ) : (
        <div className="grid wide">
          {classes?.map((c) => (
            <Link key={c.id} to={`/teacher/class/${c.id}`} style={{ textDecoration: 'none', color: 'inherit' }}>
              <div className="card stack" style={{ gap: '.6rem' }}>
                <div>
                  <h3 style={{ margin: 0 }}>{c.name}</h3>
                  <p className="small muted" style={{ margin: 0 }}>
                    {c.student_count} öğrenci
                  </p>
                </div>
                <span className="joincode">
                  <small>KOD</small> {c.join_code}
                </span>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
