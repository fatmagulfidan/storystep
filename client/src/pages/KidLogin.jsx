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
    <div className="card authcard center">
      <div style={{ fontSize: '3rem', lineHeight: 1 }} aria-hidden="true">🎒</div>
      <h1>Merhaba!</h1>
      <p className="sub">Öğretmeninin verdiği kodu yaz, hemen başlayalım.</p>

      <form onSubmit={submit} className="stack" style={{ gap: '.8rem', textAlign: 'left' }}>
        {error && <p className="error" style={{ margin: 0 }}>{error}</p>}
        <div className="field">
          <label htmlFor="joinCode">Sınıf kodu</label>
          <input
            id="joinCode" className="codeinput" required autoCapitalize="characters"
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
            id="pin" className="pinput" required inputMode="numeric" pattern="\d{4}" maxLength={4}
            value={form.pin} onChange={set('pin')} placeholder="••••"
          />
        </div>
        <button className="btn block" disabled={busy}>
          {busy ? 'Bekle…' : 'Hadi başlayalım! 🚀'}
        </button>
      </form>

      <p className="small muted" style={{ marginTop: '1.1rem', marginBottom: 0 }}>
        Öğretmen misin? <Link to="/login">Buradan gir</Link>
      </p>
    </div>
  );
}
