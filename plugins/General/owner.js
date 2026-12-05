export default {
  name: 'owner',
  aliases: ['aboutowner', 'myowner'],
  description: 'About the bot owner',
  run: async ({ client, m, prefix }) => {
    const text = [
      '👨‍💻 *About the Owner*',
      '',
      '🔹 *Name:* Arnold Adez',
      '🔹 *Brand:* ADEZ TECH',
      '🔹 *Contact:* wa.me/254111783552',
      '',
      '*Quick links:*',
      `▸ ${prefix}fullmenu - All commands`,
      `▸ ${prefix}credits - Bot credits`,
      '',
      '_POWERED BY ADEZ TECH_'
    ].join('\n');
    await client.sendMessage(m.chat, { text }, { quoted: m });
  }
};
