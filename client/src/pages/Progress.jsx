import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import ProgressPanel from '../components/ProgressPanel.jsx';
import Loading from '../components/Loading.jsx';

export default function Progress() {
  const [summary, setSummary] = useState(null);
  const [error, setError] = useState('');

  useEffect(() => {
    api('/progress/me').then(setSummary).catch((err) => setError(err.message));
  }, []);

  if (error) return <p className="error">{error}</p>;
  if (!summary) return <Loading />;

  return (
    <div className="stack">
      <h1>İlerlemem</h1>
      <ProgressPanel summary={summary} childView />
    </div>
  );
}
