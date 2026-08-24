export default function Loading({ label = 'Yükleniyor…' }) {
  return (
    <p className="empty" role="status">
      <span className="face">📖</span>
      {label}
    </p>
  );
}
