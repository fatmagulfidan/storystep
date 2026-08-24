# StoryStep

Okul çağındaki çocuklar için **seviyeli İngilizce okuma** uygulaması.
Khan Academy Kids'in kütüphane bölümünden yola çıkar, ama anadili İngilizce olan
çocuklara değil, **İngilizceyi yabancı dil olarak öğrenen** çocuklara göre kurulmuştur:
seviyeler CEFR'e göredir, dokunulan her kelimenin Türkçesi vardır ve öğretmenin
takip edebileceği ölçülebilir bir ilerleme tutulur.

| | Khan Academy Kids | StoryStep |
|---|---|---|
| Seviye | Sınıf düzeyi (K, 1st…) | CEFR (Pre-A1 → B1) |
| Bilinmeyen kelime | Resimden tahmin | Dokun → anlam + **Türkçe** + telaffuz |
| Ölçüm | Yok | Dakikada kelime, anlama testi, seri gün |
| Öğretmen | Yok | Sınıf paneli, ödev atama, öğrenci takibi |

---

## Ekranlar

**Çocuk tarafı**

- **Kütüphane** — Her metin CEFR seviyesi, kelime sayısı, tahmini süre ve konu
  etiketleriyle. Çocuk varsayılan olarak yalnızca kendi bandını görür (kendi
  seviyesi ± 1); böylece raf, onu yıldıracak metinlerle dolu olmaz.
- **Okuyucu** — Sözlükte karşılığı olan kelimelerin altı çizilidir. Dokununca
  anlamı, Türkçesi, örnek cümlesi ve 🔊 telaffuzu açılır; tek tıkla kelime
  defterine gider. "Bana oku" düğmesi metnin tamamını sesli okur.
- **Anlama testi** — Her metnin sonunda çoktan seçmeli sorular. **Cevap anahtarı
  tarayıcıya hiç gönderilmez**, değerlendirme sunucuda yapılır.
- **Kelime defteri** — Kaydedilen kelimeler aralıklı tekrar (spaced repetition)
  merdiveniyle geri gelir: bilinen kelime 1 → 2 → 4 → 8 → 16 → 32 gün sonra,
  hatırlanmayan kelime 10 dakika sonra.
- **İlerleme** — Seri gün, XP, toplam okuma süresi, dakikada kelime, test başarısı,
  son 7 günün grafiği.

**Öğretmen / veli tarafı**

- Sınıf oluşturma ve sınıf kodu (çocuklar e-posta değil, **sınıf kodu + ad + 4
  haneli şifre** ile girer).
- Öğrenci ekleme, başlangıç seviyesi atama ve elle seviye değiştirme.
- Sınıf tablosu: her çocuğun seviyesi, bitirdiği metin sayısı, okuma süresi,
  test başarısı, serisi ve son okuma tarihi.
- Metin atama (ödev) ve kaçının bitirdiğinin takibi.

### Seviye atlama

Çocuk kendi seviyesindeki **son 3 testin hepsinden %80 ve üzeri** aldığında bir
üst seviyeye çıkar (`server/src/services/progress.js`). Seviye verilmez, kazanılır;
öğretmen istediğinde panelden elle de değiştirebilir.

---

## Kütüphane içeriği

13 metin, dört seviyeye dağılmış:

| Seviye | Metin | Toplam kelime |
|---|---|---|
| Pre-A1 | 3 | 140 |
| A1 | 4 | 560 |
| A2 | 3 | 703 |
| B1 | 3 | 953 |

İki kaynak birlikte kullanılır:

- **Kamu malı metinler** — Ezop masalları (Aslan ile Fare, Kurt Geliyor, Tavşan ile
  Kaplumbağa, Ağustos Böceği ile Karınca) her seviyeye uygun şekilde yeniden yazılmıştır.
  Masallar kamu malıdır, buradaki metinler StoryStep uyarlamasıdır.
- **Özgün metinler** — hikâyeler ve bilgi metinleri (uzay kampı, kuş göçü, yanardağlar).

İçerik `server/src/db/content/` altında düz JavaScript dosyalarıdır; her metin
kendi sözlüğünü ve sorularını taşır. `npm run seed` bu dosyaları tek doğruluk
kaynağı sayar ve veritabanını onlara göre günceller. Kelime sayısı ve tahmini
okuma süresi metinden otomatik hesaplanır.

---

## Mimari

```
storystep/
├── server/            Express 5 + PostgreSQL API
│   └── src/
│       ├── routes/      auth, library, reading, wordbank, progress, classes, assignments
│       ├── services/     progress.js — seri, XP, seviye atlama
│       ├── middleware/   JWT doğrulama, rol kontrolü, hata yönetimi
│       ├── db/           schema.sql, migrate, seed, content/
│       └── utils/        scrypt şifreleme, JWT, CEFR seviyeleri
└── client/            React 19 + Vite
    └── src/
        ├── pages/        Landing, Login, KidLogin, Library, Reader, Quiz, Words, Progress, Teacher*
        ├── components/   Layout, BookCard, ProgressPanel
        └── lib/          api, auth context, Web Speech, biçimlendirme
```

Üretimde tek servis çalışır: API, `client/dist` klasörünü de statik olarak sunar.

**Çok kiracılı (multi-tenant) veri modeli.** Her şeyin tepesinde `organizations`
vardır; bir aile de bir okul da aynı yapıyı kullanır. Öğretmen yalnızca kendi
organizasyonundaki sınıfları ve öğrencileri görebilir — bu, sorgu düzeyinde
zorunlu tutulur, sadece arayüzde gizlenmez.

**Şifreler.** Yetişkinler e-posta + şifre, çocuklar sınıf kodu + kullanıcı adı +
4 haneli PIN ile girer. İkisi de Node'un kendi `scrypt`'i ile hash'lenir; harici
bir şifreleme bağımlılığı yoktur.

---

## Çalıştırma

### Docker ile (en hızlısı)

```bash
docker compose up --build
```

Uygulama http://localhost:3000 adresinde açılır; veritabanı otomatik olarak
migrate edilir ve demo verisiyle doldurulur.

### Elle

Gerekenler: Node.js 20+ ve çalışan bir PostgreSQL 14+.

```bash
cp .env.example .env          # DATABASE_URL'i kendi veritabanına göre düzenle
npm run install:all
npm run migrate               # tabloları oluşturur
npm run seed                  # 13 metni ve demo okulu yükler

npm run dev                   # 1. terminal: API   → http://localhost:3000
npm run dev:client            # 2. terminal: arayüz → http://localhost:5173
```

Geliştirme sırasında tarayıcıda **http://localhost:5173** açılır; Vite, `/api`
isteklerini 3000'deki API'ye yönlendirir.

Tek servis olarak (üretimdeki gibi) çalıştırmak için önce arayüzü derle:

```bash
npm run build                 # client/dist üretir
npm start                     # her şey http://localhost:3000 üzerinde
```

### Veritabanı ve SSL

`DATABASE_SSL` varsayılan olarak kapalıdır. Yerel veya Docker'daki PostgreSQL
TLS konuşmaz, açık bırakılırsa `The server does not support SSL connections`
hatası alırsın. Render, Neon, Supabase gibi barındırılan bir veritabanına
bağlanırken `DATABASE_SSL=true` yap (ya da bağlantı adresinde `sslmode=require`
bulunsun — o da otomatik algılanır).

### Demo hesapları

`npm run seed` bir demo okul oluşturur:

| Rol | Giriş |
|---|---|
| Öğretmen | `teacher@storystep.demo` / `storystep123` |
| Öğrenci | sınıf kodu `DEMO24`, kullanıcı adı `ada` · `kerem` · `zeynep`, şifre `1234` |

Demo verisi istenmiyorsa: `SEED_DEMO=false npm run seed`

---

## API

Bütün uçlar `/api` altındadır ve `/health` dışında `Authorization: Bearer <token>` ister.

| Uç | Metot | Kim | Açıklama |
|---|---|---|---|
| `/health` | GET | herkes | Servis ve veritabanı durumu |
| `/api/auth/register` | POST | herkes | Organizasyon + sahip hesabı oluşturur |
| `/api/auth/login` | POST | herkes | Yetişkin girişi |
| `/api/auth/student-login` | POST | herkes | Sınıf kodu + ad + PIN ile çocuk girişi |
| `/api/auth/me` | GET | hepsi | Oturumdaki kullanıcı (+ çocuksa profili) |
| `/api/library` | GET | hepsi | Kütüphane; `level`, `theme`, `kind`, `search`, `all` filtreleri |
| `/api/library/:slug` | GET | hepsi | Metin + sözlük + sorular (cevapsız) |
| `/api/reading/sessions` | POST | öğrenci | Okuma oturumu başlatır |
| `/api/reading/sessions/:id/finish` | POST | öğrenci | Bitirir, dakikada kelimeyi hesaplar, seriyi günceller |
| `/api/reading/quiz` | POST | öğrenci | Testi sunucuda değerlendirir, seviye atlamayı kontrol eder |
| `/api/wordbank` | GET/POST | öğrenci | Kelime defteri |
| `/api/wordbank/review` | GET | öğrenci | Tekrar zamanı gelen kartlar |
| `/api/wordbank/:id/review` | POST | öğrenci | Hatırladı / hatırlamadı |
| `/api/progress/me` | GET | öğrenci | Kendi ilerleme özeti |
| `/api/progress/students/:id` | GET | öğretmen | Bir çocuğun ilerleme özeti |
| `/api/classes` | GET/POST | öğretmen | Sınıflar |
| `/api/classes/:id` | GET | öğretmen | Sınıf paneli (öğrenciler + istatistikler) |
| `/api/classes/:id/students` | POST | öğretmen | Öğrenci ekler |
| `/api/classes/:id/assignments` | GET/POST | öğretmen | Ödev atar / listeler |
| `/api/assignments/mine` | GET | öğrenci | Bana atanan metinler |

---

## Testler

### Otomatik

```bash
createdb storystep_test   # bir kez, test veritabanı
npm test                  # 25 test
npm run lint
```

Testler gerçek bir PostgreSQL veritabanına karşı çalışır (`TEST_DATABASE_URL`);
her koşuda şema kurulur ve kütüphane yeniden yüklenir. CI (`.github/workflows/ci.yml`)
bir postgres servisi ayağa kaldırır, lint + test çalıştırır ve arayüzü derler.

### Elle deneme listesi

Demo verisiyle uygulamayı baştan sona görmek için:

**Çocuk tarafı** — `/kid` adresinden sınıf kodu `DEMO24`, kullanıcı adı `kerem`,
şifre `1234`:

1. Kütüphane yalnızca çocuğun bandını gösteriyor mu? (Kerem A1 → Pre-A1, A1 ve
   A2 görünür, B1 görünmez. "Bütün seviyeleri göster"i işaretleyince hepsi gelir.)
2. Bir hikâye aç, **altı çizili** bir kelimeye dokun: Türkçesi, anlamı, örnek
   cümlesi ve 🔊 düğmesi çıkıyor mu?
3. "Deftere ekle" de — kelime yeşile dönüyor mu?
4. Altı çizili **olmayan** bir kelimeye dokun: sözlükte yok, sadece sesli okunur.
5. "Bitirdim" → soruları cevapla → gönder. Skor halkası, doğru/yanlış renkleri.
6. Kelimelerim → "Tekrara başla": kart çevirme, "Biliyordum" / "Hatırlamadım".
7. İlerlemem: bitirilen metin, dakikada kelime ve haftalık grafik doldu mu?

**Öğretmen tarafı** — `/login` adresinden `teacher@storystep.demo` /
`storystep123`:

8. Sınıf 4B'yi aç: Kerem'in az önceki okuması tabloda göründü mü?
9. Bir metni ödev olarak ata; sonra çocuk hesabına dönünce "Öğretmeninden"
   bölümünde çıkıyor mu?
10. Bir öğrencinin seviyesini değiştir; o çocuğun kütüphanesi buna göre değişiyor mu?

**Sınırların çalıştığını görmek için** (asıl ilginç kısım):

11. Çocuk hesabıyla giriş yapmışken tarayıcıya `/teacher` yaz — kendi ekranına
    geri atılır.
12. Bir metnin soru sayfasında sayfa kaynağına bak: `correct_index` hiçbir yerde
    geçmez, cevaplar sunucuda değerlendirilir.
13. Yanlış sınıf koduyla giriş dene — "Yanlış sınıf kodu, ad veya şifre".

---

## Yol haritası

**v1 (bu depo)** — kütüphane, okuyucu, sözlük, kelime defteri, anlama testi,
ilerleme, öğretmen paneli, ödev.

**v2 — ürünü satan iki özellik**

1. **Sesli okuma değerlendirmesi.** Çocuk sesli okur, tarayıcının konuşma tanıma
   API'si dinler; doğruluk ve dakikada kelime skoru çıkar. Velinin "ölçülebilir
   ilerleme" diye para ödediği şey budur.
2. **Kişiselleştirilmiş hikâye üretimi.** Claude API ile çocuğun seviyesine,
   ilgi alanına ve kelime defterinde zorlandığı kelimelere göre ona özel hikâye.
   Sabit bir kütüphanenin yapamayacağı tek şey budur.

**v3 — SaaS**

- Abonelik ve faturalandırma: aile planı (1 veli + 3 çocuk) ve öğrenci başına
  okul lisansı. Veri modeli buna baştan hazır (`organizations.plan`).
- Rozet ve ödül sistemi, sınıf içi okuma yarışmaları.
- Öğretmen için sınıf raporu dışa aktarma (PDF / Excel).

---

## Lisans

Kod: özel. Ezop masalları kamu malıdır; bu depodaki uyarlamalar ve diğer bütün
metinler StoryStep içindir.
