export const LEVEL_LABELS = {
  preA1: 'İlk adım',
  A1: 'A1 · Başlangıç',
  A2: 'A2 · Temel',
  B1: 'B1 · Orta',
};

export const LEVELS = ['preA1', 'A1', 'A2', 'B1'];

export function levelName(level) {
  return LEVEL_LABELS[level] || level;
}

// Strips punctuation and quotes so a tapped word matches the glossary key.
export function normalizeWord(raw) {
  return raw.toLowerCase().replace(/[^a-zçğıöşü']/g, '').replace(/^'+|'+$/g, '');
}

export function formatMinutes(minutes) {
  if (!minutes) return '0 dk';
  if (minutes < 60) return `${minutes} dk`;
  return `${Math.floor(minutes / 60)} sa ${minutes % 60} dk`;
}

export function dayLabel(isoDate) {
  return ['Paz', 'Pzt', 'Sal', 'Çar', 'Per', 'Cum', 'Cmt'][new Date(isoDate).getDay()];
}
