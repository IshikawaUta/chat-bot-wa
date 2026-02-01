require('dotenv').config();
const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const Groq = require("groq-sdk");

// ================= KONFIGURASI =================
const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const ADMIN_NUMBER = '62895701060973@c.us'; // GANTI dengan nomor WA Anda (format internasional)

const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        handleSIGINT: false,
        handleSIGTERM: false,
        protocolTimeout: 0,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--disable-extensions',
            '--disable-gpu',
            '--single-process'
        ],
    }
});

// ================= EVENT LISTENER =================

client.on('qr', (qr) => {
    console.log('=== SCAN QR CODE DI BAWAH INI ===');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('✅ Bot Admin Eksa Shop Aktif! (Mode: Auto-Forward ke Admin)');
});

client.on('message', async (msg) => {
    const isGroup = msg.from.endsWith('@g.us');
    if (isGroup || msg.fromMe || msg.isStatus || msg.type !== 'chat') return;

    try {
        const chat = await msg.getChat();
        const contact = await msg.getContact();

        const chatCompletion = await groq.chat.completions.create({
            messages: [
                {
                    role: "system",
                    content: `Kamu adalah Admin Toko "Eksa Shop".
                    
                    LAYANAN TOKO:
                    1. Pembuatan Website: Rp 500.000 - Rp 1.000.000
                    2. Pemasangan Wifi: Rp 250.000 - Rp 1.000.000

                    ATURAN BALASAN:
                    - Jawab hanya jika pertanyaan berkaitan dengan salam, sapa admin, layanan toko, harga, atau cara pesan.
                    - Jika pertanyaan di luar topik (tanya kabar, curhat, matematika, umum, dll), kamu WAJIB menjawab hanya dengan satu kata: IGNORE
                    - Gunakan sapaan Kak/Gan dan bahasa ramah.
                    - Format pemesanan: Nama, Alamat, Jenis Layanan.`
                },
                {
                    role: "user",
                    content: msg.body
                }
            ],
            model: "llama-3.3-70b-versatile",
            temperature: 0.1, 
        });

        const replyText = chatCompletion.choices[0]?.message?.content || "";

        // ================= LOGIKA PENGALIHAN KE MANUSIA =================
        if (replyText.includes("IGNORE")) {
            console.log(`⚠️ Pesan di luar topik dari ${msg.from}. Mengalihkan ke Admin...`);

            // 1. Beri tahu pelanggan bahwa admin manusia akan mengambil alih
            await msg.reply("Mohon maaf Kak, untuk pertanyaan tersebut akan dijawab langsung oleh Admin kami ya. Tunggu sebentar... 🙏");

            // 2. Kirim notifikasi ke nomor WhatsApp Anda (Admin)
            const alertMsg = `🔔 *OPERAN CHAT BARU*\n\n` +
                             `👤 *Nama:* ${contact.pushname || 'Pelanggan'}\n` +
                             `📱 *Nomor:* ${msg.from.replace('@c.us', '')}\n` +
                             `💬 *Pesan:* _"${msg.body}"_\n\n` +
                             `_Silakan balas secara manual._`;

            await client.sendMessage(ADMIN_NUMBER, alertMsg);
            return; 
        }

        // ================= KIRIM BALASAN AI (Jika Relevan) =================
        await chat.sendSeen();
        await chat.sendStateTyping();
        
        console.log(`📩 Membalas chat relevan [${msg.from}]`);
        await msg.reply(replyText);

    } catch (error) {
        console.error("❌ Error:", error.message);
    }
});

client.on('disconnected', (reason) => {
    console.log('⚠️ Bot terputus:', reason);
    client.initialize(); 
});

process.on('SIGINT', async () => {
    console.log('\n(SIGINT) Menutup Bot...');
    await client.destroy();
    process.exit(0);
});

client.initialize();