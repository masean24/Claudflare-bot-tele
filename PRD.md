# PRD Singkat: Cloudflare DNS Telegram Bot

## Ringkasan
Cloudflare DNS Telegram Bot adalah bot Telegram pribadi untuk mengelola beberapa akun Cloudflare dari satu chat admin. Bot berjalan dengan long polling di VPS Ubuntu, tanpa webhook, tanpa database, dan memakai file lokal untuk backup serta audit log.

## Tujuan
- Mempercepat operasi DNS harian tanpa membuka dashboard Cloudflare.
- Mendukung lebih dari satu akun Cloudflare melalui alias.
- Menjaga secret tetap di `.env` dan tidak tampil di chat, backup, atau audit log.
- Menyediakan MVP stabil yang mudah dideploy dengan PM2.

## Pengguna
Satu atau beberapa admin pribadi yang Telegram user ID-nya masuk whitelist `.env`.

## Fitur MVP
- Whitelist admin Telegram.
- Multi akun Cloudflare: alias, display name, token, account ID.
- List akun dan zone.
- Add zone type `full` tanpa memilih plan berbayar.
- Tampilkan nameserver dan status zone.
- Setup domain baru + upsert MX.
- List, add, delete DNS record: A, AAAA, CNAME, TXT, MX.
- Upsert MX cepat.
- Backup DNS record ke JSON.
- Audit log JSON lines.
- Error handling aman dan jelas.

## Batasan MVP
- Tidak ada UI web.
- Tidak ada database.
- Tidak mengubah nameserver di registrar.
- Delete record ambigu diblokir jika ada lebih dari satu record type+name.
- Update record umum belum tersedia selain MX upsert.

## Acceptance Criteria
- `npm install` berhasil.
- `npm start` menjalankan bot long polling.
- Non-admin menerima `Unauthorized.`
- Semua command wajib tersedia dan memberi error format yang jelas.
- Mutasi DNS membuat backup dan audit log.
- Secret tidak pernah muncul di output bot, backup, audit, atau README.
