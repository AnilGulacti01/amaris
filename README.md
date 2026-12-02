# Amaris — Focus Companion

Odaklanmak için tasarlanmış, maskotlu bir zamanlayıcı uygulaması. Pomodoro, geri sayım ve
kronometre modları tek ekranda; her mod için farklı maskot ifadeleri eşlik ediyor.
Web olarak çalışır, Capacitor ile Android'e paketlenir.

![Menü ekranı](docs/preview-menu.jpg)
![Oturum ekranı](docs/preview-session.jpg)

## Özellikler

- **Pomodoro** — çalışma / mola döngüsü, tur sayısı ayarlanabilir
- **Geri sayım** — istediğin süre kadar tek seferlik sayaç
- **Kronometre** — süresiz ileri sayım
- Sürüklenebilir maskot (menüde ve oturum ekranında, dokunmatik uyumlu)
- Faz geçişlerinde maskot ifadesi ve tamamlanma animasyonu
- Karanlık, minimal arayüz; mobil öncelikli yerleşim

## Teknolojiler

| Katman | Teknoloji |
| --- | --- |
| Arayüz | Vanilla JavaScript, CSS (custom properties + keyframes) |
| Derleme | Vite |
| Mobil paket | Capacitor 8 (Android) |

Bağımlılık yok: React/Vue gibi bir framework kullanılmıyor, DOM doğrudan yönetiliyor.

## Kurulum

```bash
npm install
npm run dev      # http://localhost:5173
npm run build    # dist/
npm run preview  # derlenmiş sürümü önizle
```

## Android

```bash
npm run build
npx cap add android      # ilk seferde (android/ deposuz gelir)
npx cap sync android
npx cap open android     # Android Studio ile derle
```

`android/` ve `dist/` üretilen çıktı oldukları için depoya dahil edilmez.

## APK

Hazır kurulabilir sürüm: [Releases](../../releases) → `Amaris-v1.0.apk`.
(`Amaris-v1.0-debug.apk` yalnızca geliştirme içindir, daha yavaştır.)

## Yapı

```
src/
  main.js          # durum makinesi, ekranlar, zamanlayıcı
  drag.js          # maskot sürükleme
  style.css        # temel stiller
  overrides.css    # ayar ekranı düzeltmeleri
  experience.css   # geçiş animasyonları
public/assets/     # maskot ifadeleri, intro görseli
```

## Lisans

MIT — bkz. [LICENSE](LICENSE).
