const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const { translate } = require('@vitalets/google-translate-api');
const express = require('express');

// تشغيل سيرفر ويب وهمي عشان السيرفر يقبل المشروع
const app = express();
const port = process.env.PORT || 8080;

app.get('/', (req, res) => {
    res.send('Bot is running safely!');
});

app.listen(port, () => {
    console.log(`Server listening on port ${port}`);
});

// تهيئة البوت بإعدادات تناسب بيئة لينكس والسيرفرات
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        headless: true,
        args: [
            '--no-sandbox',
            '--disable-setuid-sandbox',
            '--disable-dev-shm-usage',
            '--no-first-run',
            '--no-zygote',
            '--single-process',
            '--disable-gpu'
        ],
    }
});

// إظهار كود الـ QR في الـ Logs
client.on('qr', (qr) => {
    console.log('--- QR CODE START ---');
    qrcode.generate(qr, { small: true });
    console.log('--- QR CODE END ---');
});

client.on('ready', () => {
    console.log('البوت جاهز ومستعد للترجمة بالـ Reply على السيرفر!');
});

// الاستماع للرسائل والترجمة
client.on('message', async (msg) => {
    try {
        const text = msg.body ? msg.body.trim().toLowerCase() : '';
        if (!text) return;

        if (msg.hasQuotedMsg) {
            if (text === 'en') {
                const quotedMsg = await msg.getQuotedMessage();
                const res = await translate(quotedMsg.body, { to: 'en' });
                await msg.reply(`🇬🇧 *English:* \n${res.text}`);
                return;
            }
            
            if (text === 'ar') {
                const quotedMsg = await msg.getQuotedMessage();
                const res = await translate(quotedMsg.body, { to: 'ar' });
                await msg.reply(`🇪🇬 *العربية:* \n${res.text}`);
                return;
            }
        }
    } catch (error) {
        console.error('حدث خطأ أثناء الترجمة:', error);
    }
});

client.initialize();