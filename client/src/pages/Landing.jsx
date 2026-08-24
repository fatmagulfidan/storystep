import { Link } from 'react-router-dom';

const FEATURES = [
  {
    icon: '📚',
    tint: 'var(--a1-tint)',
    title: 'Seviyeli kütüphane',
    body: 'Pre-A1’den B1’e hikâyeler ve bilgi metinleri. Çocuk kendi seviyesinin bir altı ve bir üstünü görür — ne sıkılır ne de yılar.',
  },
  {
    icon: '👆',
    tint: 'var(--a2-tint)',
    title: 'Dokun, anla, kaydet',
    body: 'Bilmediği kelimeye dokunur: anlamı, Türkçesi, telaffuzu. Tek tıkla kelime defterine gider, aralıklı tekrarla geri gelir.',
  },
  {
    icon: '📈',
    tint: 'var(--preA1-tint)',
    title: 'Ölçülebilir ilerleme',
    body: 'Dakikada kelime, anlama testi başarısı, seri gün sayısı. Öğretmen sınıfın tamamını tek ekranda görür.',
  },
];

export default function Landing() {
  return (
    <>
      <section className="hero">
        <span className="float" style={{ top: '12%', left: '8%' }} aria-hidden="true">🦁</span>
        <span className="float" style={{ top: '22%', right: '10%' }} aria-hidden="true">🚀</span>
        <span className="float" style={{ bottom: '14%', left: '16%' }} aria-hidden="true">🐢</span>
        <span className="float" style={{ bottom: '20%', right: '15%' }} aria-hidden="true">🪁</span>

        <h1>İngilizceyi okuyarak öğren</h1>
        <p>
          Seviyesine uygun hikâyeler, dokunduğun her kelimenin Türkçesi ve öğretmeninin
          takip edebildiği gerçek bir ilerleme.
        </p>
      </section>

      <div className="doors">
        <Link className="door" to="/kid">
          <span className="face" aria-hidden="true">🎒</span>
          <h2>Ben öğrenciyim</h2>
          <p>Sınıf kodun, adın ve 4 haneli şifren yeterli.</p>
          <span className="btn">Okumaya başla</span>
        </Link>

        <Link className="door" to="/login">
          <span className="face" aria-hidden="true">👩‍🏫</span>
          <h2>Öğretmen / Veli</h2>
          <p>Sınıfını kur, metin ata, ilerlemeyi izle.</p>
          <span className="btn ghost">Giriş yap</span>
        </Link>
      </div>

      <section className="features">
        {FEATURES.map((f) => (
          <article className="feature" key={f.title}>
            <span className="icon" style={{ background: f.tint }} aria-hidden="true">{f.icon}</span>
            <h3>{f.title}</h3>
            <p>{f.body}</p>
          </article>
        ))}
      </section>
    </>
  );
}
