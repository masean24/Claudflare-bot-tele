# Checklist Testing Manual

## Setup Lokal
- Jalankan `npm install`.
- Copy `.env.example` ke `.env`.
- Isi `TELEGRAM_BOT_TOKEN`.
- Isi `TELEGRAM_ADMIN_ID`.
- Isi minimal satu akun Cloudflare, contoh `main`.
- Jalankan `npm start`.

## Telegram
- Kirim `/start` dari admin, pastikan bot merespons.
- Kirim `/menu`, pastikan tombol Accounts dan Help muncul.
- Klik Accounts, pilih account, pilih domain, lalu cek tombol Status/Records/Backup.
- Kirim `/help`, pastikan semua command tampil.
- Kirim command dari akun Telegram non-admin, pastikan respons `Unauthorized.`

## Akun dan Zone
- `/accounts` menampilkan alias tanpa token.
- `/zones main` menampilkan daftar domain dan status.
- `/addzone main domainbaru.com` membuat zone atau mendeteksi sudah ada.
- `/zonestatus main domainbaru.com` menampilkan status, zone ID sebagian, dan nameserver.

## DNS Records
- `/records main domain.com` menampilkan record ringkas.
- `/add main domain.com TXT test "hello world"` membuat TXT record.
- `/add main domain.com A @ 123.123.123.123` membuat A record root.
- `/delete main domain.com TXT test` menghapus TXT jika hanya satu match.
- Coba konflik CNAME dengan A/AAAA pada name yang sama, pastikan diblokir.

## MX
- `/mx main domain.com mail.avorix.id 10` create/update MX root.
- `/setupdomain main domainbaru.com mail.avorix.id 10` membuat zone jika perlu dan memasang MX.
- Jika zone sukses tapi MX gagal, pastikan bot memberi partial success.

## Backup dan Audit
- `/backup main domain.com` membuat file JSON di `data/backups`.
- Setiap command mutasi mengisi `data/audit.log`.
- Pastikan backup dan audit tidak berisi token.

## Deploy
- Jalankan bot dengan PM2.
- Cek `pm2 logs cf-dns-bot`.
- Restart dengan `pm2 restart cf-dns-bot`.
