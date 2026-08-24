import { levelName } from '../lib/format';

// The cover carries the level colour, so a child learns to recognise "my
// shelf" by colour before they can read the badge.
export default function BookCard({ text, onOpen, footer, done = false }) {
  return (
    <button className={`book ${text.cefr_level}`} onClick={() => onOpen(text)}>
      <span className="cover">
        {text.cover_emoji}
        {text.kind === 'nonfiction' && <span className="kind">bilgi</span>}
      </span>

      <span className="body">
        <h3>{text.title}</h3>
        <span className={`badge ${text.cefr_level}`}>{levelName(text.cefr_level)}</span>
        <span className="meta">
          {text.word_count ? <span>{text.word_count} kelime</span> : null}
          {text.est_minutes ? <span>~{text.est_minutes} dk</span> : null}
        </span>
        {done && <span className="foot done">✓ Bitirdin</span>}
        {footer && <span className="foot">{footer}</span>}
      </span>
    </button>
  );
}
