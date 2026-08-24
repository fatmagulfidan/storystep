import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../lib/api';
import { LEVELS, levelName } from '../lib/format';
import BookCard from '../components/BookCard.jsx';
import Loading from '../components/Loading.jsx';

export default function Library() {
  const navigate = useNavigate();
  const [texts, setTexts] = useState(null);
  const [themes, setThemes] = useState([]);
  const [filters, setFilters] = useState({ level: '', theme: '', kind: '', all: false });
  const [error, setError] = useState('');

  useEffect(() => {
    api('/library/themes').then((d) => setThemes(d.themes)).catch(() => {});
  }, []);

  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.level) params.set('level', filters.level);
    if (filters.theme) params.set('theme', filters.theme);
    if (filters.kind) params.set('kind', filters.kind);
    if (filters.all) params.set('all', 'true');

    setTexts(null);
    api(`/library?${params}`)
      .then((d) => setTexts(d.texts))
      .catch((err) => setError(err.message));
  }, [filters]);

  const set = (key) => (e) =>
    setFilters({ ...filters, [key]: e.target.type === 'checkbox' ? e.target.checked : e.target.value });

  return (
    <div className="stack">
      <div className="section-head">
        <h1>Kütüphane</h1>
        {texts && <span className="muted small">{texts.length} metin</span>}
      </div>

      <div className="card row" style={{ gap: '.6rem' }}>
        <select value={filters.level} onChange={set('level')} aria-label="Seviye">
          <option value="">📊 Seviye: benim bandım</option>
          {LEVELS.map((l) => (
            <option key={l} value={l}>{levelName(l)}</option>
          ))}
        </select>

        <select value={filters.theme} onChange={set('theme')} aria-label="Konu">
          <option value="">🏷️ Bütün konular</option>
          {themes.map((t) => (
            <option key={t} value={t}>{t}</option>
          ))}
        </select>

        <select value={filters.kind} onChange={set('kind')} aria-label="Tür">
          <option value="">📖 Hikâye + bilgi</option>
          <option value="story">Sadece hikâye</option>
          <option value="nonfiction">Sadece bilgi metni</option>
        </select>

        <label className="check">
          <input type="checkbox" checked={filters.all} onChange={set('all')} />
          Bütün seviyeleri göster
        </label>
      </div>

      {error && <p className="error">{error}</p>}
      {!texts ? (
        <Loading label="Raflar hazırlanıyor…" />
      ) : texts.length === 0 ? (
        <p className="empty">
          <span className="face">🔍</span>
          Bu filtrelerle metin yok. Filtreleri değiştirmeyi dene.
        </p>
      ) : (
        <div className="grid">
          {texts.map((t) => (
            <BookCard key={t.id} text={t} onOpen={(x) => navigate(`/app/read/${x.slug}`)} />
          ))}
        </div>
      )}
    </div>
  );
}
