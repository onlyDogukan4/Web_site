# Asmalı Ambalaj — Yönetim kurulumu (bir kez)

## 1. Vercel → Settings → Environment Variables
| Ad | Değer |
|---|---|
| `KV_REST_API_URL`, `KV_REST_API_TOKEN` | Upstash Redis bağlantısı (Vercel entegrasyonu ekler). Varsa MongoDB kullanılmaz. |
| `MONGODB_URI` | (İsteğe bağlı, yalnızca Upstash yoksa) Atlas bağlantı adresi. **Atlas → Network Access → `0.0.0.0/0` izni şart** (Vercel sabit IP kullanmaz). Eksikse API'ler boş/sahte veri döner. |
| `ADMIN_PASSWORD` | Güçlü yeni şifre (panel + mobil uygulama) |
| `NTFY_TOPIC` | Tahmin edilemez ad, örn. `asmali-k7x2q9m4vz81` |
| `WEBHOOK_SECRET` | Uzun rastgele metin |
| `PAYTR_*`, `SITE_URL`, `GROQ_*` | (mevcut) |

Ekledikten sonra **Redeploy**.

## 2. Bildirimler (telefon + bilgisayar)
Telefona **ntfy** uygulaması → `NTFY_TOPIC` adına abone ol. PC'de https://ntfy.sh/NTFY_TOPIC aç → "Bildirimleri aç".
🛒 yeni sipariş · 💰 ödeme geldi (kartta PayTR onayıyla otomatik) · ⚠️ eşleşmeyen / tutarı uyuşmayan para.

## 3. Havale bildirimi
Banka SMS'ini Android'de bir "SMS Forwarder" uygulamasıyla `POST https://SITENIZ/api/payment-hook`
(header `x-webhook-secret: WEBHOOK_SECRET`, gövde `{"text":"<SMS>"}`) adresine yönlendir.
Müşteri havale açıklamasına sipariş numarasını (`MOD-…`) yazar; sistem eşleştirir, "ÖDENDİ" yapar, bildirim yollar.

## 4. Yayın akışı
Panel/uygulamada her değişiklik **taslak** olur → **Önizle** → **YAYINLA**.

## 5. Mobil uygulama
`https://SITENIZ/app` → tarayıcı menüsü → "Ana ekrana ekle". (APK: `downloads/` klasörüne bkz.)

## Şirket bilgileri
`site.config.json` dosyasını düzenleyin (unvan, MERSİS, e-posta, Instagram...). Boş alanlar sitede görünmez. Yayında sayfalar otomatik yeniden üretilir.
