# MRC Fair & Furniture

Web Design and Programming dersi için yaptığım proje. MRC, fuar standı ve mobilya üreten bir firma. Firmanın şu anki sitesi sadece tanıtım sitesi, ürün ya da proje eklemek için her seferinde yazılımcıya gitmek gerekiyor. Ben de bunu müşterinin alışveriş yapabildiği, teklif verebildiği, randevu alabildiği, firmanın da her şeyi kendi panelinden yönetebildiği bir siteye çevirmeye çalıştım.

## Ne yapılabiliyor?

**Müşteri tarafı**
- Mobilyaları mağazadan sepete ekleyip satın alabiliyor (ödeme demo, gerçek para çekilmiyor).
- Fuar standı hazır ürün olmadığı için onu satmadım. Müşteri aklındaki standı yazıp bir fiyat öneriyor, firma kabul ediyor ya da yeni fiyat veriyor. Anlaşırlarsa ödeme yapılıyor.
- Özel tasarım mobilya için "Design your own" butonundan randevu alıp tasarımını anlatabiliyor.
- Ürünlere soru sorabiliyor, firmanın cevabı ürün sayfasında görünüyor.
- My Account sayfasında siparişlerini, randevularını, tekliflerini ve sorularını tarihleriyle görebiliyor.
- AI asistana ne istediğini yazınca ürün ya da proje öneriyor, randevu sayfasında da uygun boş saatleri öneriyor.

**Firma tarafı (admin paneli)**
- Ürün ekleme, düzenleme, silme, stok değiştirme
- Siparişler, mesajlar (ürün soruları), randevular, teklifler, işler, projeler, fiyat aralıkları için ayrı sekmeler
- Panelden fotoğraf yüklenebiliyor

## Kullandıklarım
- Frontend: React (Vite), Material UI, HTML ve CSS
- Backend: Java, Spring Boot
- Veritabanı: PostgreSQL
- Giriş ve yetki: Firebase Authentication
- AI kısmı için Groq'un ücretsiz API'si

## Klasörler
```
SourceCode
├── frontend   -> React kodu, fotoğraflar public/images içinde
├── backend    -> Spring Boot kodu, panelden yüklenen fotoğraflar uploads içinde
└── database   -> mrcdb_backup.dump (veritabanı yedeği)
```

Backend'i katmanlara ayırdım: `controller`, `service`, `repository`, `entity`, `dto`, `security`, `exception`. İstek önce Firebase token kontrolünden geçiyor (`FirebaseTokenFilter`), sonra controller -> service -> repository sırasıyla gidiyor. Hatalar `GlobalExceptionHandler`'da tek yerden yakalanıyor.

## Nasıl çalıştırılır?

**1. Veritabanı**

PostgreSQL'de `mrcdb` adında boş bir veritabanı oluşturup yedeği yükleyin:
```
pg_restore -U postgres -h localhost -p 5432 -d mrcdb --no-owner database/mrcdb_backup.dump
```

**2. Backend**

`application.properties` içinde kullanıcı adını kendi PostgreSQL kullanıcınıza göre değiştirin. Şifreyi koda yazmadım, ortam değişkeninden okunuyor:
```
cd backend
$env:DB_PASSWORD="sifre"; $env:FIREBASE_CREDENTIALS="firebase-key.json dosyasının yolu"; $env:GROQ_API_KEY="anahtar"; .\gradlew bootRun
```
`http://localhost:8080` adresinde açılıyor.

**3. Frontend**
```
cd frontend
npm install
npm run dev
```
`http://localhost:5173` adresinde açılıyor.

## Notlar
- Firebase servis hesabı dosyası ve Groq anahtarı gizli olduğu için projede yok. Firebase anahtarı olmadan giriş yapılamıyor, sunumda kendi bilgisayarımda çalıştırıyorum.
- Groq anahtarı olmazsa AI kısmı kapanmıyor, basit kurallarla öneri yapmaya devam ediyor.
- Fotoğrafları veritabanına koymadım, sadece yollarını tutuyorum. Dosyalar klasörlerde duruyor, böylece veritabanı şişmiyor.
- Siparişi ya da sorusu olan bir ürün silinince tamamen silinmiyor, sadece gizleniyor. Yoksa eski siparişlerde ürün bilgisi kayboluyordu.
- Şirket hesabı: `mrcfuar@mrc-demo.com`
