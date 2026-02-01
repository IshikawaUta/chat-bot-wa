# 🤖 Bot Admin Whatsapp (Llama 3.3)

Bot WhatsApp otomatis berbasis Node.js yang menggunakan **whatsapp-web.js** dan otak AI dari **Groq (Llama 3.3 70B)**. Bot ini dirancang untuk melayani pertanyaan pelanggan mengenai layanan sebuah toko.

## 📋 Prasyarat

Sebelum menjalankan bot, pastikan perangkat kamu sudah terinstall:

* [Node.js](https://nodejs.org/) (Versi 20+)
* [Git](https://git-scm.com/)
* API Key dari [Groq Cloud](https://console.groq.com/)

---

## 🚀 Cara Instalasi & Menjalankan

### 1. Clone Repositori

```bash
git clone https://github.com/IshikawaUta/chat-bot-wa.git
cd chat-bot-wa
```

### 2. Instalasi Dependensi

```bash
npm install
```

### 3. Konfigurasi Environment

Buat file baru bernama `.env` di folder root project dan masukkan API Key Groq kamu:

```env
GROQ_API_KEY=gsk_xxxxxxxxxxxxxxxxxxxx
```

### 4. Menjalankan Bot (Manual)

```bash
node index.js
```

---

## ⚙️ Menjalankan Sebagai Service (Auto-Restart)

Agar bot tetap berjalan di latar belakang dan otomatis aktif saat server restart, ikuti langkah-langkah berikut:

### 1. Buat File Service

Gunakan perintah berikut untuk membuat file konfigurasi systemd:

```bash
sudo nano /etc/systemd/system/bot-wa.service
```

### 2. Konfigurasi Service

Salin dan tempel konfigurasi di bawah ini ke dalam editor tersebut:

```ini
[Unit]
Description=Bot WhatsApp
After=network.target

[Service]
# Sesuaikan dengan username kamu
User=username
Group=username

# Path ke folder proyek
WorkingDirectory=/home/username/Documents/chat-bot-wa

# Menggunakan path Node dari NVM
ExecStart=/home/username/.config/nvm/versions/node/v20.19.6/bin/node index.js

# Environment variables penting agar modul node terbaca
Environment=NODE_VERSION=v20.19.6
Environment=PATH=/home/username/.config/nvm/versions/node/v20.19.6/bin:/usr/local/sbin:/usr/local/bin:/usr/sbin:/usr/bin:/sbin:/bin

Restart=always
RestartSec=10
StandardOutput=journal
StandardError=journal
SyslogIdentifier=bot-wa

[Install]
WantedBy=multi-user.target
```

### 3. Aktifkan Service
Jalankan perintah berikut untuk memuat ulang daemon dan mengaktifkan bot secara permanen:

```bash
sudo systemctl daemon-reload
sudo systemctl enable bot-wa.service
sudo systemctl start bot-wa.service
```

---

## 🖥️ Monitoring & Debugging

Gunakan perintah-perintah berikut untuk memantau kinerja bot:

* **Cek Log Bersih (Real-time):**
Menampilkan output bot secara langsung tanpa metadata sistem tambahan.

```bash
sudo journalctl -u bot-wa.service -f -o cat
```

* **Cek Status Service:**
Melihat apakah bot sedang berjalan (`active`), mati, atau error.

```bash
sudo systemctl status bot-wa.service
```

* **Melihat Log Error Terakhir:**

```bash
sudo journalctl -u bot-wa.service -n 50 --no-pager
```

---

## 🛠️ Detail Teknis & Layanan

Edit file **`index.js`** cari bagian **`messages`** lalu sesuaikan detail teknis dan layanan.

## ⚠️ Penanganan Error

* Jika terjadi **Rate Limit** pada API Groq, bot akan memberitahu pelanggan bahwa trafik sedang padat.
* Jika koneksi terputus, bot akan mencoba menghubungkan ulang secara otomatis.
* Gunakan `CTRL + C` untuk mematikan bot secara aman (jika dijalankan manual) agar sesi browser tertutup dengan rapi.