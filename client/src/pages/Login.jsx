import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';

export default function Login() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn('/auth/login', form);
      navigate('/teacher');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card authcard">
      <h1>Tekrar hoş geldin</h1>
      <p className="sub">Öğretmen ve veli girişi.</p>

      <form onSubmit={submit} className="stack" style={{ gap: '.8rem' }}>
        {error && <p className="error" style={{ margin: 0 }}>{error}</p>}
        <div className="field">
          <label htmlFor="email">E-posta</label>
          <input
            id="email" type="email" autoComplete="email" required
            value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
          />
        </div>
        <div className="field">
          <label htmlFor="password">Şifre</label>
          <input
            id="password" type="password" autoComplete="current-password" required
            value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })}
          />
        </div>
        <button className="btn block" disabled={busy}>{busy ? 'Giriş yapılıyor…' : 'Giriş yap'}</button>
      </form>

      <p className="small muted center" style={{ marginTop: '1.1rem', marginBottom: 0 }}>
        Hesabın yok mu? <Link to="/register">Kayıt ol</Link> · Öğrenci misin?{' '}
        <Link to="/kid">Buradan gir</Link>
      </p>
    </div>
  );
}
