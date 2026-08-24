import { Link } from 'react-router-dom';
import { dayLabel, formatMinutes, levelName } from '../lib/format';

// The same numbers serve the child ("look how far you got") and the grown-up
// ("is this working?"), so both screens render this panel.
export default function ProgressPanel({ summary, childView = false }) {
  const { profile, totals, week, recent, words } = summary;
  const busiest = Math.max(1, ...week.map((d) => d.seconds));

  return (
    <div className="stack">
      <div className="grid" style={{ gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))' }}>
        <div className="stat">
          <div className="value">{levelName(profile.cefr_level).replace(' · ', ' ')}</div>
          <div className="label">Seviye</div>
        </div>
        <div className="stat">
          <div className="value">🔥 {profile.streak_days}</div>
          <div className="label">Günlük seri</div>
        </div>
        <div className="stat">
          <div className="value">{totals.texts_finished}</div>
          <div className="label">Bitirilen metin</div>
        </div>
        <div className="stat">
          <div className="value">{formatMinutes(totals.minutes)}</div>
          <div className="label">Toplam okuma</div>
        </div>
        <div className="stat">
          <div className="value">{totals.avg_wpm || '—'}</div>
          <div className="label">Dakikada kelime</div>
        </div>
        <div className="stat">
          <div className="value">{totals.quiz_accuracy === null ? '—' : `%${totals.quiz_accuracy}`}</div>
          <div className="label">Anlama başarısı</div>
        </div>
      </div>

      <div className="card">
        <h3>Son 7 gün</h3>
        <div className="week">
          {week.map((d) => (
            <div className="day" key={d.day}>
              <div
                className={`bar ${d.seconds > 0 ? 'on' : ''}`}
                style={{ height: `${Math.round((d.seconds / busiest) * 60) + 4}px` }}
                title={`${Math.round(d.seconds / 60)} dk`}
              />
              <span className="small muted">{dayLabel(d.day)}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="card spread">
        <div>
          <strong>{words.saved} kelime kaydedildi</strong>
          <p className="small muted" style={{ margin: 0 }}>
            {words.due > 0 ? `${words.due} tanesi tekrar zamanı` : 'Tekrar sırası bekleyen yok'}
          </p>
        </div>
        {childView && words.due > 0 && (
          <Link className="btn mint" to="/app/words">Tekrar et</Link>
        )}
      </div>

      <div className="card">
        <h3>Son okunanlar</h3>
        {recent.length === 0 ? (
          <p className="muted small">Henüz bitirilmiş metin yok.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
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
                    <td>{r.last_quiz || '—'}</td>
                    <td>{r.wpm ? `${r.wpm} kel/dk` : '—'}</td>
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
