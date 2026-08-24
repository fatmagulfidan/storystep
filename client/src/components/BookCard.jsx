import { levelName } from '../lib/format';

export default function BookCard({ text, onOpen, footer }) {
  return (
    <button className="book" onClick={() => onOpen(text)}>
      <span className="cover">{text.cover_emoji}</span>
      <h3>{text.title}</h3>
      <span className={`badge ${text.cefr_level}`}>{levelName(text.cefr_level)}</span>
      <span className="small muted">
        {text.word_count} kelime · ~{text.est_minutes} dk
        {text.kind === 'nonfiction' ? ' · bilgi metni' : ''}
      </span>
      {footer}
    </button>
  );
}
