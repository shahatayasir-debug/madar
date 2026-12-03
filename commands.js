const config = require('./config');

async function handleCommand({ sock, chatJid, senderJid, text, m }) {
  if (!text.startsWith(config.prefix)) return;

  const args = text.slice(1).trim().split(/ +/);
  const command = args.shift().toLowerCase();
  const isGroup = chatJid.endsWith('@g.us');

  // فحص البوت
  if (command === 'ping') {
    await sock.sendMessage(chatJid, { text: '🏴‍☠️ *MADARA BOT شغال!*' }, { quoted: m });
  }

  // القائمة
  if (command === 'منيو' || command === 'menu' || command === 'help') {
    await sock.sendMessage(chatJid, { text: `🔥 *${config.botName}*

*الاوامر:*
${config.prefix}ping - فحص البوت
${config.prefix}منيو - عرض القائمة
${config.prefix}ايدي - ايدي القروب
${config.prefix}جروب - معلومات القروب` }, { quoted: m });
  }

  // ايدي القروب
  if (command === 'ايدي' || command === 'id') {
    await sock.sendMessage(chatJid, { text: `🆔 ايدي الشات:\n${chatJid}` }, { quoted: m });
  }

  // معلومات القروب
  if (command === 'جروب' || command === 'group') {
    if (!isGroup) return sock.sendMessage(chatJid, { text: '⚠️ الامر ده للقروبات بس' }, { quoted: m });
    try {
      const info = await sock.groupMetadata(chatJid);
      await sock.sendMessage(chatJid, { text: `👥 *${info.subject}*\n\nعدد الاعضاء: ${info.participants.length}\nايدي القروب: ${chatJid}` }, { quoted: m });
    } catch (e) {
      await sock.sendMessage(chatJid, { text: 'ما قدرت اجيب معلومات القروب' }, { quoted: m });
    }
  }
}

module.exports = { handleCommand };