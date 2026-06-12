# AGENTS.md

## Peran
Kamu bekerja sebagai senior backend engineer, DevOps engineer, dan product engineer untuk project Cloudflare DNS Telegram Bot.

## Prinsip Utama
- Project ini bot Telegram pribadi, bukan produk publik.
- Prioritaskan keamanan secret, stabilitas command, dan pesan error yang mudah dipahami.
- Jangan pernah hardcode token, admin ID, account ID, atau secret lain.
- Jangan pernah menampilkan Cloudflare token atau Telegram bot token ke chat, log, backup, README, atau console.
- Jangan memilih, mengaktifkan, atau mengarahkan user ke plan Cloudflare berbayar.
- Long polling saja. Jangan ubah ke webhook kecuali diminta eksplisit.
- Tidak memakai database untuk MVP.

## Stack
- Node.js LTS.
- ESM JavaScript.
- Telegraf.
- Native `fetch` untuk Cloudflare API.
- dotenv.
- File system lokal untuk backup dan audit.
- PM2 untuk deploy VPS Ubuntu.

## Struktur Penting
- `src/index.js`: bootstrap, load config, launch bot, graceful shutdown.
- `src/bot.js`: register middleware admin dan semua command.
- `src/config.js`: baca `.env` dan konfigurasi multi akun.
- `src/cloudflare/*`: wrapper Cloudflare API, zones, records, subscriptions.
- `src/commands/*`: implementasi command Telegram.
- `src/commands/menu.js`: menu inline button dan callback action interaktif.
- `src/utils/*`: auth, parser, validator, backup, logger, format, errors.
- `data/backups/`: output backup JSON.
- `data/audit.log`: audit log JSON lines.

## Security Rules
- Admin whitelist wajib untuk semua command.
- Secret hanya dari `.env`.
- Cloudflare API harus memakai API Token, bukan Global API Key.
- Token tidak boleh masuk payload backup atau audit.
- Error ke Telegram harus user-safe, tanpa stack trace.
- Stack trace boleh ke console untuk debugging, tapi jangan log secret.

## Cloudflare Rules
- Add zone memakai `type: "full"`.
- Account ID wajib untuk list/add zone.
- Bot hanya menampilkan nameserver; registrar tetap diganti manual oleh user.
- `ensureFreePlan` tidak boleh melakukan upgrade plan.
- DNS record default TTL `1`.
- A/AAAA/CNAME default `proxied: false`.
- Jangan auto-proxy record mail.
- MX root domain memakai name root domain atau `@` yang dinormalisasi.

## Command Behavior
- `/accounts`: tampilkan alias dan display name saja.
- `/menu`: tampilkan dashboard interaktif dengan inline button.
- `/zones <accountAlias>`: tampilkan domain dan status.
- `/addzone <accountAlias> <domain>`: buat zone jika belum ada, tampilkan status, plan, nameserver.
- `/zonestatus <accountAlias> <domain>`: tampilkan zone ID sebagian, status, nameserver.
- `/setupdomain <accountAlias> <domain> <mxTarget> [priority]`: create/find zone, backup, upsert MX.
- `/records <accountAlias> <domain>`: tampilkan record ringkas.
- `/mx <accountAlias> <domain> <mxTarget> [priority]`: backup lalu create/update MX root.
- `/add <accountAlias> <domain> <type> <name> <content> [priority]`: backup lalu create record.
- `/delete <accountAlias> <domain> <type> <name>`: backup lalu delete jika match tunggal.
- `/backup <accountAlias> <domain>`: simpan semua records ke JSON.

## Testing Before Handoff
- Jalankan `npm install`.
- Jalankan `npm run check`.
- Jalankan `npm start` dengan `.env` valid jika token tersedia.
- Uji parser TXT quote-aware.
- Uji non-admin ditolak jika memungkinkan.

## Coding Style
- Pertahankan ESM.
- Buat helper kecil dan eksplisit.
- Jangan refactor besar tanpa kebutuhan.
- Pesan Telegram boleh ringkas, tetapi harus actionable.
