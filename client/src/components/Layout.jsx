import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../lib/auth.jsx';

const STUDENT_NAV = [
  { to: '/app', label: 'Bugün', end: true },
  { to: '/app/library', label: 'Kütüphane' },
  { to: '/app/words', label: 'Kelimelerim' },
  { to: '/app/progress', label: 'İlerlemem' },
];

const GROWNUP_NAV = [{ to: '/teacher', label: 'Sınıflarım', end: true }];

export default function Layout({ children }) {
  const { user, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const links = user?.role === 'student' ? STUDENT_NAV : GROWNUP_NAV;
  const home = user ? (user.role === 'student' ? '/app' : '/teacher') : '/';

  return (
    <div className="app">
      <header className="topbar">
        <div className="wrap">
          <Link className="logo" to={home}>
            <span className="mark" aria-hidden="true">📖</span>
            <span>Story<em>Step</em></span>
          </Link>

          {user && (
            <nav className="nav">
              {links.map((l) => (
                <NavLink key={l.to} to={l.to} end={l.end}>
                  {l.label}
                </NavLink>
              ))}
            </nav>
          )}

          <div className="row" style={{ gap: '.55rem' }}>
            {user?.role === 'student' && profile && (
              <span className="streak" title="Üst üste okuduğun gün ve topladığın puan">
                <span>🔥 {profile.streak_days}</span>
                <span className="sep">·</span>
                <span>⭐ {profile.xp}</span>
              </span>
            )}
            {user ? (
              <button
                className="btn ghost small"
                onClick={() => {
                  signOut();
                  navigate('/');
                }}
              >
                Çıkış
              </button>
            ) : (
              <Link className="btn small" to="/login">
                Giriş
              </Link>
            )}
          </div>
        </div>
      </header>

      <main>
        <div className="wrap">{children}</div>
      </main>
    </div>
  );
}
