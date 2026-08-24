import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { LEVELS, levelName } from '../lib/format';
import Loading from '../components/Loading.jsx';

const EMPTY_STUDENT = { displayName: '', username: '', pin: '', cefrLevel: 'preA1' };

// A one-glance read on how a child is doing: green is fine, amber is watch,
// red needs help.
function Accuracy({ value }) {
  if (value === null || value === undefined) return <span className="muted">—</span>;
  const tone = value >= 70 ? '' : value >= 50 ? 'low' : 'bad';
  return (
    <span className="meter">
      <span className="track">
        <span className={`fill ${tone}`} style={{ width: `${value}%` }} />
      </span>
      <span className="small" style={{ fontWeight: 800 }}>%{value}</span>
    </span>
  );
}

export default function ClassDetail() {
  const { id } = useParams();
  const [data, setData] = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [library, setLibrary] = useState([]);
  const [form, setForm] = useState(EMPTY_STUDENT);
  const [assignId, setAssignId] = useState('');
  const [dueAt, setDueAt] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  function load() {
    Promise.all([api(`/classes/${id}`), api(`/classes/${id}/assignments`), api('/library?all=true')])
      .then(([klass, a, lib]) => {
        setData(klass);
        setAssignments(a.assignments);
        setLibrary(lib.texts);
        if (!assignId && lib.texts[0]) setAssignId(String(lib.texts[0].id));
      })
      .catch((err) => setError(err.message));
  }

  useEffect(load, [id]);

  async function addStudent(e) {
    e.preventDefault();
    setError('');
    setNotice('');
    try {
      const res = await api(`/classes/${id}/students`, { method: 'POST', body: form });
      setNotice(
        `${res.student.displayName} eklendi. Giriş için: sınıf kodu ${res.joinCode}, ` +
          `kullanıcı adı ${res.student.username}, şifre ${form.pin}`
      );
      setForm(EMPTY_STUDENT);
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function changeLevel(studentId, cefrLevel) {
    try {
      await api(`/classes/${id}/students/${studentId}`, { method: 'PATCH', body: { cefrLevel } });
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function assign(e) {
    e.preventDefault();
    setError('');
    try {
      await api(`/classes/${id}/assignments`, {
        method: 'POST',
        body: { textId: Number(assignId), dueAt: dueAt || null },
      });
      setDueAt('');
      load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function unassign(assignmentId) {
    try {
      await api(`/classes/${id}/assignments/${assignmentId}`, { method: 'DELETE' });
      setAssignments(assignments.filter((a) => a.id !== assignmentId));
    } catch (err) {
      setError(err.message);
    }
  }

  if (error && !data) return <p className="error">{error}</p>;
  if (!data) return <Loading />;

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  return (
    <div className="stack" style={{ gap: '1.5rem' }}>
      <div>
        <div className="spread">
          <h1 style={{ margin: 0 }}>{data.class.name}</h1>
          <span className="joincode">
            <small>SINIF KODU</small> {data.class.join_code}
          </span>
        </div>
        <p className="small muted" style={{ margin: '.5rem 0 0' }}>
          Öğrencilerin bu kod, kendi kullanıcı adları ve 4 haneli şifreleriyle giriş yapar.
        </p>
      </div>

      {error && <p className="error">{error}</p>}
      {notice && <p className="notice">{notice}</p>}

      <section className="card">
        <div className="section-head">
          <h2>Öğrenciler</h2>
          <span className="muted small">{data.students.length} kişi</span>
        </div>

        {data.students.length === 0 ? (
          <p className="muted small" style={{ margin: 0 }}>Bu sınıfta henüz öğrenci yok.</p>
        ) : (
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Öğrenci</th>
                  <th>Seviye</th>
                  <th>Metin</th>
                  <th>Süre</th>
                  <th>Anlama</th>
                  <th>Seri</th>
                  <th>Son okuma</th>
                </tr>
              </thead>
              <tbody>
                {data.students.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <span className="who">
                        <span className="avatar" aria-hidden="true">
                          {s.display_name.slice(0, 1).toLocaleUpperCase('tr')}
                        </span>
                        <span>
                          <Link to={`/teacher/student/${s.id}`}>{s.display_name}</Link>
                          <span className="small muted" style={{ display: 'block' }}>@{s.username}</span>
                        </span>
                      </span>
                    </td>
                    <td>
                      <select
                        className="compact"
                        value={s.cefr_level || 'preA1'}
                        onChange={(e) => changeLevel(s.id, e.target.value)}
                        aria-label={`${s.display_name} seviyesi`}
                      >
                        {LEVELS.map((l) => (
                          <option key={l} value={l}>{levelName(l)}</option>
                        ))}
                      </select>
                    </td>
                    <td className="num">{s.texts_finished}</td>
                    <td className="num">{s.minutes} dk</td>
                    <td><Accuracy value={s.quiz_accuracy} /></td>
                    <td className="num">{s.streak_days > 0 ? `🔥 ${s.streak_days}` : '—'}</td>
                    <td className="small muted">
                      {s.last_finished_at
                        ? new Date(s.last_finished_at).toLocaleDateString('tr-TR')
                        : 'hiç'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <section className="card">
        <h2>Öğrenci ekle</h2>
        <form className="form-grid" onSubmit={addStudent}>
          <div className="field">
            <label htmlFor="displayName">Adı</label>
            <input id="displayName" required value={form.displayName} onChange={set('displayName')} />
          </div>
          <div className="field">
            <label htmlFor="username">Kullanıcı adı</label>
            <input id="username" required value={form.username} onChange={set('username')} />
          </div>
          <div className="field">
            <label htmlFor="pin">4 haneli şifre</label>
            <input id="pin" required pattern="\d{4}" maxLength={4} value={form.pin} onChange={set('pin')} />
          </div>
          <div className="field">
            <label htmlFor="cefrLevel">Başlangıç seviyesi</label>
            <select id="cefrLevel" value={form.cefrLevel} onChange={set('cefrLevel')}>
              {LEVELS.map((l) => (
                <option key={l} value={l}>{levelName(l)}</option>
              ))}
            </select>
          </div>
          <button className="btn">+ Ekle</button>
        </form>
      </section>

      <section className="card">
        <h2>Ödevler</h2>
        <form className="form-grid" onSubmit={assign}>
          <div className="field" style={{ gridColumn: 'span 2', minWidth: '14rem' }}>
            <label htmlFor="text">Metin</label>
            <select id="text" value={assignId} onChange={(e) => setAssignId(e.target.value)}>
              {library.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.cefr_level} · {t.title}
                </option>
              ))}
            </select>
          </div>
          <div className="field">
            <label htmlFor="due">Son gün (isteğe bağlı)</label>
            <input id="due" type="date" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
          </div>
          <button className="btn">Ata</button>
        </form>

        {assignments.length > 0 && (
          <div className="tablewrap" style={{ marginTop: '1.1rem' }}>
            <table>
              <thead>
                <tr>
                  <th>Metin</th>
                  <th>Seviye</th>
                  <th>Bitiren</th>
                  <th>Son gün</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {assignments.map((a) => (
                  <tr key={a.id}>
                    <td>{a.cover_emoji} {a.title}</td>
                    <td><span className={`badge ${a.cefr_level}`}>{a.cefr_level}</span></td>
                    <td className="num">{a.finished_count} / {data.students.length}</td>
                    <td className="small muted">
                      {a.due_at ? new Date(a.due_at).toLocaleDateString('tr-TR') : '—'}
                    </td>
                    <td>
                      <button className="btn icon" onClick={() => unassign(a.id)} aria-label="Ödevi kaldır">
                        🗑
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
