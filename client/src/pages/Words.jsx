import { useEffect, useState } from 'react';
import { api } from '../lib/api';
import { speak, speechAvailable } from '../lib/speech';
import Loading from '../components/Loading.jsx';

// Two modes on one page: the whole notebook, and a review round of the words
// that are due today.
export default function Words() {
  const [words, setWords] = useState(null);
  const [cards, setCards] = useState([]);
  const [index, setIndex] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const [reviewing, setReviewing] = useState(false);
  const [done, setDone] = useState(0);
  const [error, setError] = useState('');

  function load() {
    Promise.all([api('/wordbank'), api('/wordbank/review')])
      .then(([list, review]) => {
        setWords(list.words);
        setCards(review.cards);
      })
      .catch((err) => setError(err.message));
  }

  useEffect(load, []);

  async function answer(remembered) {
    const card = cards[index];
    try {
      await api(`/wordbank/${card.id}/review`, { method: 'POST', body: { remembered } });
      setDone(done + 1);
      setRevealed(false);
      if (index + 1 >= cards.length) {
        setReviewing(false);
        setIndex(0);
        load();
      } else {
        setIndex(index + 1);
      }
    } catch (err) {
      setError(err.message);
    }
  }

  async function remove(id) {
    try {
      await api(`/wordbank/${id}`, { method: 'DELETE' });
      setWords(words.filter((w) => w.id !== id));
    } catch (err) {
      setError(err.message);
    }
  }

  if (error) return <p className="error">{error}</p>;
  if (!words) return <Loading />;

  if (reviewing && cards[index]) {
    const card = cards[index];
    return (
      <div className="reader stack">
        <p className="cardcount center" style={{ margin: 0 }}>
          {index + 1} / {cards.length}
        </p>

        <div className="flashcard" onClick={() => setRevealed(true)}>
          <span className="term">{card.word}</span>
          {revealed ? (
            <>
              <span className="tr">{card.translation_tr}</span>
              <span className="small muted">{card.definition_en}</span>
            </>
          ) : (
            <span className="small muted">Türkçesini düşün, sonra karta dokun</span>
          )}
        </div>

        {revealed ? (
          <div className="row" style={{ justifyContent: 'center' }}>
            <button className="btn ghost" onClick={() => answer(false)}>Hatırlamadım</button>
            <button className="btn mint" onClick={() => answer(true)}>Biliyordum ✓</button>
          </div>
        ) : (
          <div className="row" style={{ justifyContent: 'center' }}>
            {speechAvailable && (
              <button className="btn ghost" onClick={() => speak(card.word, { rate: 0.8 })}>
                🔊 Dinle
              </button>
            )}
            <button className="btn" onClick={() => setRevealed(true)}>Cevabı göster</button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="stack">
      <div className="section-head">
        <h1>Kelime defterim</h1>
        <span className="badge grey">{words.length} kelime</span>
      </div>

      <div className={cards.length > 0 ? 'callout' : 'card spread'}>
        <div>
          <strong>{cards.length > 0 ? `${cards.length} kelime tekrar zamanı` : 'Şimdilik tekrar yok'}</strong>
          <p className="small muted" style={{ margin: 0 }}>
            {done > 0 && `Bugün ${done} kelime tekrar ettin. `}
            Bildiğin kelimeler daha seyrek, zorlandıkların daha sık karşına çıkar.
          </p>
        </div>
        <button
          className="btn mint"
          disabled={cards.length === 0}
          onClick={() => {
            setReviewing(true);
            setIndex(0);
            setRevealed(false);
          }}
        >
          Tekrara başla
        </button>
      </div>

      {words.length === 0 ? (
        <p className="empty">
          <span className="face">📓</span>
          Henüz kelime yok. Bir hikâye okurken bilmediğin kelimeye dokun ve “Deftere ekle” de.
        </p>
      ) : (
        <div className="card">
          <div className="tablewrap">
            <table>
              <thead>
                <tr>
                  <th>Kelime</th>
                  <th>Türkçe</th>
                  <th>Anlamı</th>
                  <th>Nereden</th>
                  <th />
                </tr>
              </thead>
              <tbody>
                {words.map((w) => (
                  <tr key={w.id}>
                    <td>
                      <strong>{w.word}</strong>{' '}
                      {speechAvailable && (
                        <button
                          className="btn icon" aria-label={`${w.word} nasıl okunur`}
                          onClick={() => speak(w.word, { rate: 0.8 })}
                        >
                          🔊
                        </button>
                      )}
                    </td>
                    <td style={{ color: 'var(--mint-dark)', fontWeight: 800 }}>{w.translation_tr}</td>
                    <td className="small muted">{w.definition_en}</td>
                    <td className="small muted">{w.text_title || '—'}</td>
                    <td>
                      <button className="btn icon" onClick={() => remove(w.id)} aria-label="Sil">🗑</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
