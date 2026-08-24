import { Link } from 'react-router-dom';
import { dayLabel, formatMinutes, levelName } from '../lib/format';

function Tile({ icon, value, label, small = false }) {
  return (
    <div className="tile">
      <div className="icon" aria-hidden="true">{icon}</div>
      <div className={`value ${small ? 'sm' : ''}`}>{value}</div>
      <div className="label">{label}</div>
    </div>
  );
}

// The same numbers serve the child ("look how far you got") and the grown-up
// ("is this working?"), so both screens render this panel.
export default function ProgressPanel({ summary, childView = false }) {
  const { profile, totals, week, recent, words } = summary;
  const busiest = Math.max(1, ...week.map((d) => d.seconds));
  const today = week[week.length - 1]?.day;
  // An all-zero week would otherwise render as a tall empty box that looks broken.
  const readThisWeek = week.some((d) => d.seconds > 0);

  return (
    <div className="stack">
      <div className="tiles">
        <Tile icon="🎯" small value={levelName(profile.cefr_level)} label="Seviye" />
        <Tile icon="🔥" value={profile.streak_days} label="Günlük seri" />
        <Tile icon="📚" value={totals.texts_finished} label="Bitirilen metin" />
        <Tile icon="⏱" small value={formatMinutes(totals.minutes)} label="Toplam okuma" />
        <Tile icon="⚡" value={totals.avg_wpm || '—'} label="Kelime / dakika" />
        <Tile
          icon="✅"
          value={totals.quiz_accuracy === null ? '—' : `%${totals.quiz_accuracy}`}
          label="Anlama başarısı"
        />
      </div>

      <div className="card">
        <div className="section-head">
          <h3>Son 7 gün</h3>
          <span className="muted small">okuma süresi</span>
        </div>
        <div className={`week ${readThisWeek ? '' : 'flat'}`}>
          {week.map((d) => (
            <div className={`day ${d.day === today ? 'today' : ''}`} key={d.day}>
              <div
                className={`bar ${d.seconds > 0 ? 'on' : ''}`}
                style={{ height: readThisWeek ? `${Math.round((d.seconds / busiest) * 70) + 5}px` : '5px' }}
                title={`${Math.round(d.seconds / 60)} dk`}
              />
              <span className="name">{dayLabel(d.day)}</span>
            </div>
          ))}
        </div>
        {!readThisWeek && (
          <p className="small muted center" style={{ margin: '.7rem 0 0' }}>
            Bu hafta henüz okuma yok.
          </p>
        )}
      </div>

      <div className="card spread">
        <div>
          <strong>{words.saved} kelime kaydedildi</strong>
          <p className="small muted" style={{ margin: 0 }}>
            {words.due > 0 ? `${words.due} tanesi tekrar zamanı` : 'Tekrar sırası bekleyen yok'}
          </p>
        </div>
        {childView && words.due > 0 && <Link className="btn mint" to="/app/words">Tekrar et</Link>}
      </div>

      <div className="card">
        <h3>Son okunanlar</h3>
        {recent.length === 0 ? (
          <p className="muted small" style={{ margin: 0 }}>Henüz bitirilmiş metin yok.</p>
        ) : (
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Metin</th>
                  <th>Seviye</th>
                  <th>Test</th>
                  <th>Hız</th>
                  <th>Tarih</th>
                </tr>
              </thead>
              <tbody>
                {recent.map((r) => (
                  <tr key={`${r.slug}-${r.finished_at}`}>
                    <td>{r.cover_emoji} {r.title}</td>
                    <td><span className={`badge ${r.cefr_level}`}>{r.cefr_level}</span></td>
                    <td className="num">{r.last_quiz || '—'}</td>
                    <td className="num">{r.wpm ? `${r.wpm} kel/dk` : '—'}</td>
                    <td className="small muted">
                      {new Date(r.finished_at).toLocaleDateString('tr-TR')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
