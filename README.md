# Cloudflare DNS Telegram Bot

Bot Telegram pribadi untuk mengelola beberapa akun Cloudflare, domain, zone status, DNS record, MX mail server, backup DNS, dan audit log tanpa membuka dashboard Cloudflare satu per satu.

Bot ini memakai long polling, bukan webhook. Tidak perlu domain, SSL, database, atau UI web untuk MVP.

## Fitur
- Whitelist Telegram admin ID.
- Menu interaktif dengan inline button.
- Multi akun Cloudflare via alias: `main`, `second`, `client`, dan seterusnya.
- List akun dan zone/domain.
- Add domain ke Cloudflare dengan zone type `full`.
- Tampilkan nameserver Cloudflare untuk dipasang manual di registrar.
- Cek status zone/domain.
- Setup domain baru sekaligus upsert MX.
- List DNS record.
- Add DNS record: A, AAAA, CNAME, TXT, MX.
- Delete DNS record jika match tunggal.
- Upsert MX root domain dengan command cepat.
- Backup DNS record ke JSON lokal.
- Audit log JSON lines.
- Validasi konflik DNS dasar.
- Secret tidak ditampilkan ke chat, backup, atau audit log.

## Struktur Folder
```text
cloudflare-dns-telegram-bot/
  package.json
  .env.example
  README.md
  PRD.md
  TESTING.md
  AGENTS.md
  src/
    index.js
    bot.js
    config.js
    cloudflare/
      client.js
      accounts.js
      zones.js
      records.js
      subscriptions.js
    commands/
      start.js
      help.js
      accounts.js
      zones.js
      addzone.js
      zonestatus.js
      setupdomain.js
      records.js
      mx.js
      add.js
      delete.js
      backup.js
    utils/
      auth.js
      parser.js
      validator.js
      backup.js
      logger.js
      format.js
      errors.js
  data/
    backups/
    audit.log
```

## Membuat Telegram Bot
1. Buka Telegram dan chat `@BotFather`.
2. Jalankan `/newbot`.
3. Ikuti instruksi nama bot dan username bot.
4. Simpan token bot dari BotFather.
5. Masukkan token ke `.env` sebagai `TELEGRAM_BOT_TOKEN`.

## Mendapatkan Telegram Admin ID
1. Chat `@userinfobot` di Telegram.
2. Ambil numeric user ID.
3. Masukkan ke `.env` sebagai `TELEGRAM_ADMIN_ID`.

Semua command akan ditolak untuk user selain ID ini.

## Membuat Cloudflare API Token
1. Login Cloudflare.
2. Buka **My Profile > API Tokens**, bukan halaman **Account API tokens**.
3. Klik **Create Token**.
4. Cara paling mudah: pilih template **Edit zone DNS** jika tersedia.
5. Jika memakai custom token, tambahkan permission sesuai kebutuhan:
   - `DNS & Zones > Zones > Read` atau UI lama `Zone > Zone > Read`.
   - `DNS & Zones > Zones > Edit` atau UI lama `Zone > Zone > Edit`, dibutuhkan untuk `/addzone` dan `/setupdomain`.
   - `DNS & Zones > DNS > Read` atau UI lama `Zone > DNS > Read`.
   - `DNS & Zones > DNS > Edit` atau UI lama `Zone > DNS > Edit`, dibutuhkan untuk add/delete/update record.
   - Jika opsi `Zones` tidak muncul, cari dengan keyword `Zone`, `Zones`, atau `Zone Settings`. Jangan pilih `Registrar Domains`; itu khusus Cloudflare Registrar dan bukan permission zone DNS biasa.
6. Batasi scope ke account/zone yang sesuai jika memungkinkan.
7. Simpan token dan masukkan ke `.env`.

Gunakan API Token, bukan Global API Key.

Catatan: halaman **Account API tokens** biasanya menampilkan permission account-level seperti `Account DNS Settings`, `DNS Firewall`, dan `DNS View`. Itu bukan permission utama yang dibutuhkan bot ini untuk mengelola DNS record zone biasa. Jika permission `Zones` atau template `Edit zone DNS` tidak muncul, pindah ke **My Profile > API Tokens**.

## Mendapatkan Cloudflare Account ID
1. Buka dashboard Cloudflare.
2. Pilih account yang ingin dipakai.
3. Account ID biasanya tampil di sidebar kanan atau URL/API area dashboard.
4. Masukkan ke `.env` sebagai `CF_<ALIAS>_ACCOUNT_ID`.

## Konfigurasi `.env`
Copy file contoh:

```bash
cp .env.example .env
```

Isi:

```env
TELEGRAM_BOT_TOKEN=123456:telegram-token
TELEGRAM_ADMIN_ID=123456789

CF_ACCOUNTS=main,second

CF_MAIN_NAME=Main Account
CF_MAIN_TOKEN=cloudflare-api-token-main
CF_MAIN_ACCOUNT_ID=cloudflare-account-id-main

CF_SECOND_NAME=Second Account
CF_SECOND_TOKEN=cloudflare-api-token-second
CF_SECOND_ACCOUNT_ID=cloudflare-account-id-second

DEFAULT_MX_TARGET=mail.avorix.id
DEFAULT_MX_PRIORITY=10
```

Alias di `CF_ACCOUNTS` harus cocok dengan prefix variable. Alias `main` memakai `CF_MAIN_*`, alias `second` memakai `CF_SECOND_*`.

## Install Lokal
Pastikan Node.js LTS sudah terinstall. Disarankan Node.js 20 atau lebih baru.

```bash
npm install
npm run check
npm start
```

Untuk development:

```bash
npm run dev
```

## Command
```text
/start
/menu
/help
/accounts
/zones <accountAlias>
/addzone <accountAlias> <domain>
/zonestatus <accountAlias> <domain>
/setupdomain <accountAlias> <domain> <mxTarget> [priority]
/records <accountAlias> <domain>
/mx <accountAlias> <domain> <mxTarget> [priority]
/add <accountAlias> <domain> <type> <name> <content> [priority]
/delete <accountAlias> <domain> <type> <name>
/backup <accountAlias> <domain>
```

Contoh:

```text
/menu
/accounts
/zones main
/addzone main domainbaru.com
/zonestatus main domainbaru.com
/setupdomain main domainbaru.com mail.avorix.id 10
/records main domainbaru.com
/mx main hubify.store mail.avorix.id 10
/add main avorix.id A @ 123.123.123.123
/add main avorix.id CNAME www avorix.id
/add main avorix.id TXT _dmarc "v=DMARC1; p=none;"
/delete main avorix.id TXT _dmarc
/backup main avorix.id
```

## Menu Interaktif
Gunakan:

```text
/menu
```

Menu ini menyediakan tombol untuk:
- melihat account Cloudflare;
- memilih domain dari account;
- cek status zone;
- melihat DNS record;
- membuat backup;
- update MX ke default `DEFAULT_MX_TARGET` dengan tombol konfirmasi.

Untuk input yang butuh detail bebas seperti tambah domain baru, add TXT panjang, atau delete record tertentu, gunakan command manual yang ditampilkan di `/help`.

## Add Domain dan Nameserver
`/addzone` menambahkan domain ke Cloudflare dengan type `full`. Setelah zone dibuat atau ditemukan, bot menampilkan nameserver Cloudflare.

Bot tidak bisa mengganti nameserver registrar. Ganti nameserver secara manual di registrar domain, lalu cek:

```text
/zonestatus main domainbaru.com
```

## Backup dan Audit
- Backup DNS record tersimpan di `data/backups/<domain>-<timestamp>.json`.
- Audit log tersimpan di `data/audit.log` sebagai JSON lines.
- Backup dan audit tidak menyimpan token.

## Deploy di Coolify
Project ini sudah siap deploy di Coolify dengan `Dockerfile` atau `docker-compose.yml`.

### Opsi 1: Deploy dari Git Repository dengan Dockerfile
Ini opsi yang paling direkomendasikan untuk Coolify.

1. Push project ini ke repository Git pribadi.
2. Di Coolify, buat resource baru.
3. Pilih **Application**.
4. Pilih repository project ini.
5. Build pack pilih **Dockerfile**.
6. Pastikan Dockerfile path:

```text
Dockerfile
```

7. Tidak perlu expose port karena bot memakai Telegram long polling, bukan HTTP server.
8. Tambahkan environment variables di Coolify:

```env
TELEGRAM_BOT_TOKEN=
TELEGRAM_ADMIN_ID=
CF_ACCOUNTS=main
CF_MAIN_NAME=Main Account
CF_MAIN_TOKEN=
CF_MAIN_ACCOUNT_ID=
DEFAULT_MX_TARGET=mail.avorix.id
DEFAULT_MX_PRIORITY=10
```

9. Tambahkan persistent storage agar backup dan audit tidak hilang saat redeploy:

```text
/app/data
```

10. Deploy.

Setelah deploy, cek logs di Coolify. Jika sukses, log akan berisi:

```text
Cloudflare DNS Telegram Bot is running with long polling.
```

### Opsi 2: Deploy dengan Docker Compose
Gunakan `docker-compose.yml` bawaan project ini jika Coolify kamu memakai mode Docker Compose.

1. Buat resource baru di Coolify.
2. Pilih Docker Compose.
3. Arahkan ke repository project ini.
4. Pastikan compose file:

```text
docker-compose.yml
```

5. Isi environment variable di Coolify.
6. Deploy.

Compose ini tidak membuka port apa pun dan membuat volume:

```text
cf_dns_bot_data:/app/data
```

Volume tersebut menyimpan:
- `data/audit.log`
- `data/backups/*.json`

Jika kamu memakai lebih dari dua alias Cloudflare, deploy mode Dockerfile lebih fleksibel karena semua environment variable dari Coolify langsung tersedia di container. Untuk mode Docker Compose, tambahkan mapping env tambahan di `docker-compose.yml`, misalnya `CF_CLIENT_TOKEN` dan `CF_CLIENT_ACCOUNT_ID`.

### Catatan Coolify
- Jangan jalankan bot yang sama di lokal dan Coolify bersamaan memakai token Telegram yang sama.
- Tidak perlu domain, SSL, atau reverse proxy.
- Jika deploy gagal karena env kosong, cek semua variable wajib sudah diisi.
- Untuk melihat error Cloudflare atau Telegram, buka logs resource di Coolify.

## Deploy VPS Ubuntu
Update server:

```bash
sudo apt update && sudo apt upgrade -y
```

Install Node.js LTS:

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs
```

Install git:

```bash
sudo apt install -y git
```

Clone atau upload project:

```bash
git clone <repo-url> cloudflare-dns-telegram-bot
cd cloudflare-dns-telegram-bot
```

Install dependency:

```bash
npm install
```

Buat `.env`:

```bash
cp .env.example .env
nano .env
```

Test manual:

```bash
npm start
```

Jika bot sudah online, tekan `Ctrl+C`, lalu install PM2:

```bash
sudo npm install -g pm2
```

Jalankan dengan PM2:

```bash
pm2 start src/index.js --name cf-dns-bot
```

Simpan proses PM2:

```bash
pm2 save
```

Setup startup:

```bash
pm2 startup
```

Ikuti command yang ditampilkan PM2, biasanya perlu dijalankan dengan `sudo`.

## Operasional PM2
Cek log:

```bash
pm2 logs cf-dns-bot
```

Restart:

```bash
pm2 restart cf-dns-bot
```

Stop:

```bash
pm2 stop cf-dns-bot
```

Status:

```bash
pm2 status
```

## Update Bot
```bash
cd cloudflare-dns-telegram-bot
git pull
npm install
pm2 restart cf-dns-bot
```

## Troubleshooting
### Bot tidak merespons
- Pastikan `npm start` atau PM2 berjalan.
- Cek `TELEGRAM_BOT_TOKEN`.
- Cek koneksi internet VPS.
- Cek `pm2 logs cf-dns-bot`.

### Selalu `Unauthorized.`
- Pastikan `TELEGRAM_ADMIN_ID` memakai numeric Telegram user ID.
- Jangan pakai username Telegram.

### Cloudflare 401 atau 403
- Token salah, expired, atau permission kurang.
- Pastikan memakai API Token.
- Pastikan permission Zone Read, DNS Read, DNS Edit tersedia.

### `/zones main` gagal account ID
- Isi `CF_MAIN_ACCOUNT_ID`.
- Pastikan alias di command sama dengan alias di `CF_ACCOUNTS`.

### Domain pending nameserver
- Ini normal setelah add zone.
- Ganti nameserver manual di registrar.
- Tunggu propagasi, lalu cek `/zonestatus`.

### TXT dengan spasi gagal
Gunakan quote:

```text
/add main avorix.id TXT _dmarc "v=DMARC1; p=none;"
```

## Catatan Keamanan
- Jangan commit `.env`.
- Jangan kirim token ke chat.
- Batasi Cloudflare API Token sesuai kebutuhan.
- Jalankan bot hanya untuk admin pribadi.
- Backup dan audit berada di server lokal; amankan akses VPS.
- Rotasi token jika pernah bocor.
- Bot tidak memilih plan berbayar dan tidak melakukan upgrade plan.
