import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';

export default function Register() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    displayName: '', email: '', password: '', orgName: '', kind: 'family',
  });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await signIn('/auth/register', form);
      navigate('/teacher');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="card authcard">
      <h1>Hesap oluştur</h1>
      <p className="sub">Bir dakika sürer. Öğrencileri sonra eklersin.</p>

      <form onSubmit={submit} className="stack" style={{ gap: '.8rem' }}>
        {error && <p className="error" style={{ margin: 0 }}>{error}</p>}
        <div className="field">
          <label htmlFor="kind">Ne için kullanacaksın?</label>
          <select id="kind" value={form.kind} onChange={set('kind')}>
            <option value="family">Kendi çocuğum için (aile)</option>
            <option value="school">Sınıfım için (okul)</option>
          </select>
        </div>
        <div className="field">
          <label htmlFor="orgName">{form.kind === 'school' ? 'Okul adı' : 'Aile adı'}</label>
          <input id="orgName" value={form.orgName} onChange={set('orgName')} placeholder="İsteğe bağlı" />
        </div>
        <div className="field">
          <label htmlFor="displayName">Adın</label>
          <input id="displayName" required value={form.displayName} onChange={set('displayName')} />
        </div>
        <div className="field">
          <label htmlFor="email">E-posta</label>
          <input id="email" type="email" autoComplete="email" required value={form.email} onChange={set('email')} />
        </div>
        <div className="field">
          <label htmlFor="password">Şifre (en az 8 karakter)</label>
          <input
            id="password" type="password" autoComplete="new-password" minLength={8} required
            value={form.password} onChange={set('password')}
          />
        </div>
        <button className="btn block" disabled={busy}>{busy ? 'Oluşturuluyor…' : 'Hesabı oluştur'}</button>
      </form>

      <p className="small muted center" style={{ marginTop: '1.1rem', marginBottom: 0 }}>
        Zaten hesabın var mı? <Link to="/login">Giriş yap</Link>
      </p>
    </div>
  );
}
