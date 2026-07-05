const TelegramBot = require('node-telegram-bot-api');
const axios = require('axios');
const fs = require('fs');

// ========== KONFIGURASI ==========
const TOKEN = '8747125708:AAHntTqfu7wRItJbddKFLNAsBZaqL6Vp3aU';
const DEVELOPER_ID = '8329321481';

const bot = new TelegramBot(TOKEN, { polling: true });

// ========== DATA USER ==========
let userData = {};
const DATA_FILE = 'user_data.json';

try {
    if (fs.existsSync(DATA_FILE)) {
        userData = JSON.parse(fs.readFileSync(DATA_FILE));
    }
} catch (e) {}

function saveUserData() {
    fs.writeFileSync(DATA_FILE, JSON.stringify(userData, null, 2));
}

function trackUser(userId, username) {
    if (!userData[userId]) {
        userData[userId] = {
            username: username || 'Unknown',
            firstSeen: new Date().toISOString(),
            lastSeen: new Date().toISOString(),
            commands: 0
        };
    } else {
        userData[userId].lastSeen = new Date().toISOString();
        userData[userId].commands += 1;
    }
    saveUserData();
}

// ========== MENU ==========
function sendMenu(chatId) {
    const menuText = `
╔══════════════════════════════════════════╗
║  💀 𝗕𝗔𝗥𝗔 𝗝𝗔𝗪𝗜𝗥 - 𝗨𝗟𝗧𝗜𝗠𝗔𝗧𝗘         ║
║  🔥 𝗣𝗥𝗘𝗠𝗜𝗨𝗠 𝗙𝗘𝗔𝗧𝗨𝗥𝗘𝗦            ║
╚══════════════════════════════════════════╝

📜 *MENU UTAMA:*

┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  𝗙𝗜𝗧𝗨𝗥 𝗡𝗬𝗔 𝗠𝗘𝗡                 ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃ /jadihitam → Ubah kulit jadi hitam┃
┃ /brat [text] → Buat sticker brat ┃
┃ /menu → Menu ini                  ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 👑 *DEVELOPER ONLY*              ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃ /list                            ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛

┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 📋 *INFO*                        ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃ /help → Bantuan                  ┃
┃ /status → Status bot             ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
    `;
    
    bot.sendMessage(chatId, menuText, { parse_mode: 'Markdown' });
}

// ========== START ==========
bot.onText(/^\/start$/, (msg) => {
    const chatId = msg.chat.id;
    const user = msg.from;
    trackUser(user.id, user.username);
    sendMenu(chatId);
});

// ========== MENU ==========
bot.onText(/^\/menu$/, (msg) => {
    const chatId = msg.chat.id;
    const user = msg.from;
    trackUser(user.id, user.username);
    sendMenu(chatId);
});

// ========== JADIHITAM ==========
bot.onText(/^\/jadihitam$/i, async (msg) => {
    const chatId = msg.chat.id;
    const user = msg.from;
    trackUser(user.id, user.username);
    const reply = msg.reply_to_message;

    if (!reply || !reply.photo) {
        return bot.sendMessage(
            chatId,
            "❌ *REPLY KE GAMBAR!*\n\n📸 Reply gambar lalu ketik /jadihitam",
            { parse_mode: 'Markdown' }
        );
    }

    try {
        const fileId = reply.photo[reply.photo.length - 1].file_id;
        const file = await bot.getFile(fileId);
        const fileUrl = `https://api.telegram.org/file/bot${TOKEN}/${file.file_path}`;

        bot.sendMessage(chatId, "⏳ *Processing image...* (5-10 detik)", {
            parse_mode: 'Markdown'
        });

        const { data } = await axios.get(
            "https://api.ikyyxd.my.id/edit/nanobananav3",
            {
                params: {
                    prompt: "ubahkan kulit nya menjadi hitam",
                    url: fileUrl,
                },
                timeout: 30000
            }
        );

        if (!data.status) {
            return bot.sendMessage(chatId, "❌ *Gagal proses gambar!*", {
                parse_mode: 'Markdown'
            });
        }

        bot.sendPhoto(chatId, data.result.result_url, {
            caption: `✅ *JADI HITAM !*\n\n🎯\nEsempe Faker Dilarang Make!`,
            parse_mode: 'Markdown'
        });
    } catch (err) {
        console.error(err);
        bot.sendMessage(chatId, "❌ *Terjadi kesalahan!*", {
            parse_mode: 'Markdown'
        });
    }
});

// ========== BRAT ==========
bot.onText(/^\/brat(?:\s+(.+))?$/i, async (msg, match) => {
    const chatId = msg.chat.id;
    const user = msg.from;
    trackUser(user.id, user.username);
    const text = match?.[1];

    if (!text) {
        return bot.sendMessage(
            chatId,
            "❌ *Contoh:*\n/brat Halo bang",
            { parse_mode: 'Markdown' }
        );
    }

    const loading = await bot.sendMessage(
        chatId,
        "⏳ *Membuat sticker brat...*",
        { parse_mode: 'Markdown' }
    );

    try {
        const url = `https://api-mininxd.vercel.app/brat?txt=${encodeURIComponent(text)}`;

        const res = await axios.get(url, {
            responseType: "arraybuffer"
        });

        const buffer = Buffer.from(res.data);

        await bot.sendSticker(chatId, buffer, {
            reply_to_message_id: msg.message_id
        });

        await bot.deleteMessage(chatId, loading.message_id);

    } catch (err) {
        console.error("BRAT ERROR:", err.message);
        try { await bot.deleteMessage(chatId, loading.message_id); } catch (e) {}
        bot.sendMessage(chatId, "❌ *Gagal membuat sticker brat.*", {
            parse_mode: 'Markdown'
        });
    }
});

// ========== LIST - DEVELOPER ONLY ==========
bot.onText(/^\/list$/, (msg) => {
    const chatId = msg.chat.id;
    const userId = msg.from.id.toString();

    if (userId !== DEVELOPER_ID) {
        return bot.sendMessage(
            chatId,
            "❌ *AKSES DITOLAK!*\n\nFitur ini hanya untuk Developer.",
            { parse_mode: 'Markdown' }
        );
    }

    const users = Object.keys(userData);
    const total = users.length;

    if (total === 0) {
        return bot.sendMessage(chatId, "📊 *Belum ada user.*", {
            parse_mode: 'Markdown'
        });
    }

    let listMsg = `👑 *LIST USER (${total})*\n\n`;
    listMsg += `━━━━━━━━━━━━━━━━━━━━━━\n`;

    users.forEach((id, i) => {
        const data = userData[id];
        const username = data.username || 'Unknown';
        const firstSeen = new Date(data.firstSeen).toLocaleDateString();
        const commands = data.commands || 0;
        listMsg += `${i+1}. @${username}\n`;
        listMsg += `   🆔 \`${id}\`\n`;
        listMsg += `   📅 ${firstSeen}\n`;
        listMsg += `   📊 ${commands} commands\n`;
        listMsg += `━━━━━━━━━━━━━━━━━━━━━━\n`;
    });

    listMsg += `\n💡 Total: ${total} user`;

    bot.sendMessage(chatId, listMsg, { parse_mode: 'Markdown' });
});

// ========== HELP ==========
bot.onText(/^\/help$/, (msg) => {
    const chatId = msg.chat.id;
    const user = msg.from;
    trackUser(user.id, user.username);
    bot.sendMessage(chatId, `
📋 *BANTUAN LENGKAP*

┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃  *COMMAND*                     ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃ /start → Mulai bot               ┃
┃ /menu → Menu utama               ┃
┃ /jadihitam → Jadi hitam        ┃
┃ /brat [text] → Sticker brat      ┃
┃ /list → List user (Dev only)     ┃
┃ /help → Bantuan ini              ┃
┃ /status → Status bot             ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
    `, { parse_mode: 'Markdown' });
});

// ========== STATUS ==========
bot.onText(/^\/status$/, (msg) => {
    const chatId = msg.chat.id;
    const user = msg.from;
    trackUser(user.id, user.username);
    const uptime = process.uptime();
    const hours = Math.floor(uptime / 3600);
    const minutes = Math.floor((uptime % 3600) / 60);
    const totalUsers = Object.keys(userData).length;
    
    bot.sendMessage(chatId, `
┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
┃ 📊 *STATUS BOT*                  ┃
┣━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┫
┃ Status: ✅ Online                ┃
┃ Uptime: ${hours}h ${minutes}m        ┃
┃ Total User: ${totalUsers}           ┃
┃ Developer: ${DEVELOPER_ID}         ┃
┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
    `, { parse_mode: 'Markdown' });
});

// ========== ERROR ==========
bot.on('polling_error', (error) => {
    console.log('Polling error:', error);
});

console.log(`
╔══════════════════════════════════════════╗
║  💀 BARA BOT - ULTIMATE                ║
║  🔥 MENU KEREN + /list + /brat         ║
╚══════════════════════════════════════════╝
`);
console.log('✅ BOT RUNNING!');
