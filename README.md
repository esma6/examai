# ExamAI — Yapay Zeka Destekli Sınav Değerlendirme Sistemi

FastAPI + Next.js + PostgreSQL stack ile geliştirilmiş üniversite sınav değerlendirme platformu.

---

## Proje Yapısı

```
examai/
├── backend/          # FastAPI + SQLAlchemy + Claude AI
│   ├── app/
│   │   ├── api/      # Endpoint'ler (auth, exams)
│   │   ├── core/     # Config, DB, Auth (JWT)
│   │   ├── models/   # SQLAlchemy modelleri
│   │   ├── schemas/  # Pydantic şemaları
│   │   ├── services/ # AI değerlendirme servisi
│   │   └── main.py
│   ├── requirements.txt
│   └── .env.example
└── frontend/         # Next.js 14 + Tailwind
    ├── app/
    │   ├── auth/     # Login, Register
    │   ├── teacher/  # Dashboard, Sınav oluştur, Sonuçlar
    │   └── student/  # Dashboard, Sınav çöz
    ├── components/   # Navbar
    ├── lib/          # API client, Zustand store
    └── .env.local.example
```

---

## Kurulum

### 1. PostgreSQL — Veritabanı Oluştur

```bash
psql -U postgres
CREATE DATABASE examai;
\q
```

### 2. Backend Kurulum

```bash
cd backend

# Sanal ortam oluştur
python -m venv venv
source venv/bin/activate        # Windows: venv\Scripts\activate

# Bağımlılıkları yükle
pip install -r requirements.txt

# .env dosyasını oluştur
cp .env.example .env
# .env dosyasını düzenle: DATABASE_URL, SECRET_KEY, ANTHROPIC_API_KEY
```

**.env dosyası:**
```
DATABASE_URL=postgresql://postgres:SIFRENIZ@localhost:5432/examai
SECRET_KEY=cok-gizli-bir-anahtar-buraya
ALGORITHM=HS256
ACCESS_TOKEN_EXPIRE_MINUTES=60
GEMINI_API_KEY=AIzaSy-buraya-key-gelecek
```

```bash
# Sunucuyu başlat (tablolar otomatik oluşur)
uvicorn app.main:app --reload --port 8000
```

API Docs: http://localhost:8000/docs

### 3. Frontend Kurulum

```bash
cd frontend

# Bağımlılıkları yükle
npm install

# .env.local dosyasını oluştur
cp .env.local.example .env.local

# Geliştirme sunucusunu başlat
npm run dev
```

Uygulama: http://localhost:3000

---

## Kullanım

### Öğretmen
1. `/auth/register` → Hesap oluştur (Rol: Öğretmen)
2. `/auth/login` → Giriş yap
3. "Yeni Sınav" → Çoktan seçmeli + açık uçlu sorular ekle
4. Cevap anahtarı ve rubrik tanımla
5. "Kaydet & Yayınla" → Öğrenciler görebilir
6. "Sonuçlar" → AI değerlendirme detaylarını gör

### Öğrenci
1. `/auth/register` → Hesap oluştur (Rol: Öğrenci)
2. `/auth/login` → Giriş yap
3. Yayınlanan sınavı seç → "Sınava Gir"
4. Soruları cevapla → "Sınavı Gönder & Değerlendir"
5. Anlık sonuç + AI geri bildirimi gör

---

## AI Değerlendirme Mantığı

| Soru Türü | Değerlendirme |
|-----------|--------------|
| Çoktan Seçmeli | Tam eşleşme → tam puan, yanlış → 0 |
| Açık Uçlu | Claude Sonnet 4 → 0-100 arası puan + Türkçe geri bildirim |

### Harf Notu Skalası
| Not | Aralık |
|-----|--------|
| AA  | 90-100 |
| BA  | 85-89  |
| BB  | 75-84  |
| CB  | 65-74  |
| CC  | 55-64  |
| FF  | 0-54   |

---

## API Endpoint'leri

### Auth
- `POST /api/auth/register` — Kayıt
- `POST /api/auth/login` — Giriş (JWT token)
- `GET  /api/auth/me` — Mevcut kullanıcı

### Öğretmen (JWT gerekli, rol: teacher)
- `POST   /api/exams` — Sınav oluştur
- `GET    /api/exams/my` — Sınavlarım
- `GET    /api/exams/{id}` — Sınav detayı
- `PATCH  /api/exams/{id}/publish` — Yayınla/Gizle
- `DELETE /api/exams/{id}` — Sil
- `GET    /api/exams/{id}/submissions` — Sonuçlar

### Öğrenci (JWT gerekli)
- `GET  /api/exams/published/all` — Yayındaki sınavlar
- `GET  /api/exams/take/{id}` — Sınav başlat
- `POST /api/exams/{id}/submit` — Cevapları gönder
- `GET  /api/exams/my/submissions` — Geçmiş sonuçlarım

---

## Geliştirme Yol Haritası

- [ ] PDF olarak sınav dışa aktarma
- [ ] Soru bankası (soru kütüphanesi)
- [ ] Sınıf/kurs bazlı gruplama
- [ ] E-posta bildirimleri
- [ ] Sınav süresi (timer)
- [ ] Admin paneli

## API Key

GEMINI_API_KEY için https://aistudio.google.com/apikey adresinden ücretsiz anahtar alabilirsiniz.
Günde 1500 istek, dakikada 15 istek kotası vardır — üniversite kullanımı için yeterli.
