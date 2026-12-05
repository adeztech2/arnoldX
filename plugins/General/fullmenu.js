import { DateTime } from 'luxon';
import fs from 'fs';
import path from 'path';
import { getSettings } from '../../lib/fastSettings.js';
import { getDeviceMode } from '../../lib/deviceMode.js';
import { ButtonV2 } from '@whiskeysockets/baileys';
import { getCommandCategories } from '../../lib/menuCommands.js';
import { menuTable } from '../../lib/menuTable.js';

export default {
  name: 'fullmenu',
  aliases: ['allmenu', 'commandslist', 'allcommands', 'fullcmds', 'fcmds', 'fm'],
  description: 'Displays the full bot command menu by category',
  run: async (context) => {
    const { client, m, totalCommands, mode, pict } = context;
    await client.sendMessage(m.chat, { react: { text: '⌛', key: m.reactKey } });
    const botname = '𝐀𝐃𝐄𝐙𝐗';

    const settings = await getSettings();
    const effectivePrefix = settings.prefix || '';

    const getGreeting = () => {
      const currentHour = DateTime.now().setZone('Africa/Nairobi').hour;
      if (currentHour >= 5 && currentHour < 12) return 'Good Morning';
      if (currentHour >= 12 && currentHour < 18) return 'Good Afternoon';
      if (currentHour >= 18 && currentHour < 22) return 'Good Evening';
      return 'Good Night';
    };

    const { categories: groups, total } = await getCommandCategories();
    let menuText = `⚡ *adezX* ⚡\n${getGreeting()}, @${m.sender.split('@')[0].split(':')[0]}\nPrefix: ${effectivePrefix}\nMode: ${mode}\nCommands: ${total}\n\n`;
    for (const group of groups) menuText += menuTable(group.name, group.commands) + '\n\n';
    menuText += '> ©𝐏𝐨𝐰𝐞𝐫𝐞𝐝 𝐁𝐲 𝐀𝐃𝐄𝐙𝐗';

    await client.sendMessage(m.chat, { react: { text: '⌛', key: m.reactKey } });
    await client.sendMessage(m.chat, {
      text: menuText,
      contextInfo: { mentionedJid: [m.sender] }
    });

    const device = await getDeviceMode();

    if (device === 'ios') {
      await client.sendMessage(m.chat, { react: { text: '✅', key: m.reactKey } });
      return;
    }

    try {
      const btnV2 = new ButtonV2(client);
      btnV2.setBody(`╭─❏ 「 Quick Nav」\n│ Tap a category to jump to it\n╰───────────────`)
          .setFooter('> ©𝐏𝐨𝐰𝐞𝐫𝐞𝐝 𝐁𝐲 𝐀𝐃𝐄𝐙𝐗')
          .addButton('📜 General', `${effectivePrefix}generalmenu`)
          .addButton('🛠️ Settings', `${effectivePrefix}settingsmenu`)
          .addButton('👥 Groups', `${effectivePrefix}groupmenu`);
      await btnV2.send(m.chat, { userJid: client.user?.id || '', mentions: [m.sender] });
      await client.sendMessage(m.chat, { react: { text: '✅', key: m.reactKey } });
    } catch {
      await client.sendMessage(m.chat, { react: { text: '✅', key: m.reactKey } });
    }
  }
};
