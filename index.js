const pino = require('pino');
const { default: makeWASocket, useMultiFileAuthState, DisconnectReason, fetchLatestBaileysVersion } = require('@whiskeysockets/baileys');
const config = require('./config');
const { handleCommand } = require('./commands');
const { handleWelcome } = require('./welcome');

function getText(m) {
  const x = m?.message;
  if (!x) return '';
  return x.conversation || x.extendedTextMessage?.text || x.imageMessage?.caption || x.videoMessage?.caption || '';
}

async function start() {
  const { state, saveCreds } = await useMultiFileAuthState('./session');
  let version;
  try { version = (await fetchLatestBaileysVersion()).version; } catch {}

  const sock = makeWASocket({
    auth: state,
    version,
    logger: pino({ level: 'silent' }),
    printQRInTerminal: false,
    browser: ['MADARA BOT', 'Chrome', '1.0.0'],
    markOnlineOnConnect: false,
    syncFullHistory: false
  });

  sock.ev.on('creds.update', saveCreds);

  if (!state.creds.registered) {
    setTimeout(async () => {
      try {
        const code = await sock.requestPairingCode(config.pairingNumber);
        console.log('\n🔐 كود ربط MADARA BOT: ' + code + '\nاكتبو في واتساب > الاجهزة المرتبطة > ربط جهاز برقم الهاتف');
      } catch (e) { console.error('فشل كود الربط:', e.message); }
    }, 3000);
  }

  sock.ev.on('connection.update', ({ connection, lastDisconnect }) => {
    if (connection === 'open') console.log('🔴 MADARA BOT متصل بواتساب');
    if (connection === 'close') {
      const code = lastDisconnect?.error?.output?.statusCode;
      if (code !== DisconnectReason.loggedOut) setTimeout(() => start().catch(console.error), 3000);
      else console.log('تم تسجيل الخروج، امسح مجلد session واربط تاني');
    }
  });

  // الترحيب والمغادرة
  sock.ev.on('group-participants.update', (update) => handleWelcome(sock, update));

  sock.ev.on('messages.upsert', async ({ messages, type }) => {
    if (type !== 'notify') return;
    for (const m of messages) {
      try {
        if (!m.message || m.key.fromMe) continue;
        const chatJid = m.key.remoteJid;
        if (!chatJid || chatJid === 'status@broadcast') continue;
        const text = getText(m).trim();
        const senderJid = m.key.participant || m.key.remoteJid;
        if (!text) continue;
        await handleCommand({ sock, chatJid, senderJid, text, m });
      } catch (e) { console.error('Message error:', e.message); }
    }
  });
}

start().catch(e => { console.error('فشل التشغيل:', e); });ةا