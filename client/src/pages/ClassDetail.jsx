import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../lib/api';
import { LEVELS, levelName } from '../lib/format';
import Loading from '../components/Loading.jsx';

const EMPTY_STUDENT = { displayName: '', username: '', pin: '', cefrLevel: 'preA1' };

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
    <div className="stack">
      <div className="spread">
        <h1>{data.class.name}</h1>
        <span className="badge grey" style={{ fontSize: '1rem', letterSpacing: '.2em' }}>
          SINIF KODU: {data.class.join_code}
        </span>
      </div>
      <p className="small muted">
        Öğrencilerin bu kod, kendi kullanıcı adları ve 4 haneli şifreleriyle giriş yapar.
      </p>

      {error && <p className="error">{error}</p>}
      {notice && <p className="notice">{notice}</p>}

      <section className="card">
        <h2>Öğrenciler</h2>
        {data.students.length === 0 ? (
          <p className="muted small">Bu sınıfta henüz öğrenci yok.</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>Öğrenci</th>
                  <th>Seviye</th>
                  <th>Metin</th>
                  <th>Süre</th>
                  <th>Test</th>
                  <th>Seri</th>
                  <th>Son okuma</th>
                </tr>
              </thead>
              <tbody>
                {data.students.map((s) => (
                  <tr key={s.id}>
                    <td>
                      <Link to={`/teacher/student/${s.id}`}>{s.display_name}</Link>
                      <div className="small muted">@{s.username}</div>
                    </td>
                    <td>
                      <select
                        value={s.cefr_level || 'preA1'}
                        onChange={(e) => changeLevel(s.id, e.target.value)}
                      >
                        {LEVELS.map((l) => (
                          <option key={l} value={l}>{levelName(l)}</option>
                        ))}
                      </select>
                    </td>
                    <td>{s.texts_finished}</td>
                    <td>{s.minutes} dk</td>
                    <td>{s.quiz_accuracy === null ? '—' : `%${s.quiz_accuracy}`}</td>
                    <td>🔥 {s.streak_days || 0}</td>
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
        <form className="row" onSubmit={addStudent} style={{ alignItems: 'flex-end' }}>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="displayName">Adı</label>
            <input id="displayName" required value={form.displayName} onChange={set('displayName')} />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="username">Kullanıcı adı</label>
            <input id="username" required value={form.username} onChange={set('username')} />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="pin">4 haneli şifre</label>
            <input id="pin" required pattern="\d{4}" maxLength={4} value={form.pin} onChange={set('pin')} />
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="cefrLevel">Başlangıç seviyesi</label>
            <select id="cefrLevel" value={form.cefrLevel} onChange={set('cefrLevel')}>
              {LEVELS.map((l) => (
                <option key={l} value={l}>{levelName(l)}</option>
              ))}
            </select>
          </div>
          <button className="btn">Ekle</button>
        </form>
      </section>

      <section className="card">
        <h2>Ödevler</h2>
        <form className="row" onSubmit={assign} style={{ alignItems: 'flex-end' }}>
          <div className="field" style={{ marginBottom: 0, minWidth: '16rem' }}>
            <label htmlFor="text">Metin</label>
            <select id="text" value={assignId} onChange={(e) => setAssignId(e.target.value)}>
              {library.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.cefr_level} · {t.title}
                </option>
              ))}
            </select>
          </div>
          <div className="field" style={{ marginBottom: 0 }}>
            <label htmlFor="due">Son gün (isteğe bağlı)</label>
            <input id="due" type="date" value={dueAt} onChange={(e) => setDueAt(e.target.value)} />
          </div>
          <button className="btn">Ata</button>
        </form>

        {assignments.length > 0 && (
          <div style={{ overflowX: 'auto', marginTop: '1rem' }}>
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
                    <td>{a.finished_count} / {data.students.length}</td>
                    <td className="small muted">
                      {a.due_at ? new Date(a.due_at).toLocaleDateString('tr-TR') : '—'}
                    </td>
                    <td>
                      <button className="btn link small" onClick={() => unassign(a.id)}>Kaldır</button>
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
