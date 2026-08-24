import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';

// Nothing here asks a child for an e-mail address: a class code from the
// teacher, their own name, and four digits they can remember.
export default function KidLogin() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ joinCode: '', username: '', pin: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn('/auth/student-login', form);
      navigate('/app');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card" style={{ maxWidth: '24rem', margin: '2rem auto' }}>
      <h1 className="center">Merhaba! 👋</h1>
      <form onSubmit={submit}>
        {error && <p className="error">{error}</p>}
        <div className="field">
          <label htmlFor="joinCode">Sınıf kodu</label>
          <input
            id="joinCode" required autoCapitalize="characters"
            style={{ textTransform: 'uppercase', letterSpacing: '.2em', fontWeight: 800 }}
            value={form.joinCode} onChange={set('joinCode')} placeholder="ABC123"
          />
        </div>
        <div className="field">
          <label htmlFor="username">Adın</label>
          <input id="username" required value={form.username} onChange={set('username')} placeholder="ada" />
        </div>
        <div className="field">
          <label htmlFor="pin">4 haneli şifren</label>
          <input
            id="pin" required inputMode="numeric" pattern="\d{4}" maxLength={4}
            style={{ letterSpacing: '.5em', fontWeight: 800, fontSize: '1.3rem' }}
            value={form.pin} onChange={set('pin')} placeholder="••••"
          />
        </div>
        <button className="btn" style={{ width: '100%' }} disabled={busy}>
          {busy ? 'Bekle…' : 'Hadi başlayalım!'}
        </button>
      </form>

      <p className="small muted center" style={{ marginTop: '1rem' }}>
        Öğretmen misin? <Link to="/login">Buradan gir</Link>
      </p>
    </div>
  );
}
