import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../lib/api';
import ProgressPanel from '../components/ProgressPanel.jsx';
import Loading from '../components/Loading.jsx';

export default function StudentDetail() {
  const { id } = useParams();
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api(`/progress/students/${id}`).then(setSummary).catch((err) => setError(err.message));
  }, [id]);

  if (error) return <p className="error">{error}</p>;
  if (!summary) return <Loading />;

  return (
    <div className="stack">
      <div className="who">
        <span className="avatar" style={{ width: 48, height: 48, fontSize: '1.2rem' }} aria-hidden="true">
          {summary.student.display_name.slice(0, 1).toLocaleUpperCase('tr')}
        </span>
        <div>
          <h1 style={{ margin: 0 }}>{summary.student.display_name}</h1>
          <p className="small muted" style={{ margin: 0 }}>@{summary.student.username}</p>
        </div>
      </div>
      <ProgressPanel summary={summary} />
    </div>
  );
}
