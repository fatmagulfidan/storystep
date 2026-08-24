import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <>
      <section className="hero">
        <h1>İngilizceyi okuyarak öğren</h1>
        <p className="muted" style={{ fontSize: '1.15rem', maxWidth: '38rem', margin: '0 auto' }}>
          Seviyesine uygun hikâyeler, dokunduğun her kelimenin Türkçesi ve öğretmeninin
          takip edebildiği gerçek bir ilerleme.
        </p>
      </section>

      <div className="choice">
        <Link to="/kid">
          <div className="card center">
            <div style={{ fontSize: '3rem' }}>🎒</div>
            <h2>Ben öğrenciyim</h2>
            <p className="muted small">Sınıf kodun, adın ve 4 haneli şifren yeterli.</p>
            <span className="btn">Okumaya başla</span>
          </div>
        </Link>

        <Link to="/login">
          <div className="card center">
            <div style={{ fontSize: '3rem' }}>👩‍🏫</div>
            <h2>Öğretmen / Veli</h2>
            <p className="muted small">Sınıfını kur, metin ata, ilerlemeyi izle.</p>
            <span className="btn ghost">Giriş yap</span>
          </div>
        </Link>
      </div>

      <section className="grid" style={{ marginTop: '2.5rem' }}>
        <div className="card">
          <h3>📚 Seviyeli kütüphane</h3>
          <p className="small muted">
            Pre-A1'den B1'e kadar hikâyeler ve bilgi metinleri. Çocuk sadece kendi
            bandındaki metinleri görür.
          </p>
        </div>
        <div className="card">
          <h3>👆 Dokun, anla, kaydet</h3>
          <p className="small muted">
            Bilmediği kelimeye dokunur: anlamı, Türkçesi, telaffuzu. Tek tıkla kelime
            defterine gider.
          </p>
        </div>
        <div className="card">
          <h3>📈 Ölçülebilir ilerleme</h3>
          <p className="small muted">
            Dakikada kelime, anlama testi başarısı, seri gün sayısı — hepsi öğretmen
            panelinde.
          </p>
        </div>
      </section>
    </>
  );
}
