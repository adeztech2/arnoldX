const META_AI = '13135550002@s.whatsapp.net';
const num = (j = '') => String(j).split('@')[0].split(':')[0];
const ids = (p) => [p.id, p.jid, p.lid, p.phoneNumber].filter(Boolean).map(num);
const ctx = (m) => m.message?.extendedTextMessage?.contextInfo || {};
const target = (m, args) => {
  const t = ctx(m).mentionedJid?.[0] || ctx(m).participant;
  if (t) return t;
  const n = args.join('').replace(/\D/g, '');
  return n.length >= 8 ? `${n}@s.whatsapp.net` : null;
};

// Group check: the sender must be an admin or owner, and optionally the bot must be admin
async function group({ sock, m, owner }, needBotAdmin = true) {
  const jid = m.key.remoteJid;
  if (!jid.endsWith('@g.us')) throw new Error('Use this in a group');
  const meta = await sock.groupMetadata(jid);
  const sender = [m.key.participant, m.key.participantPn, m.key.participantAlt].filter(Boolean).map(num);
  const me = [sock.user.id, sock.user.lid].filter(Boolean).map(num);
  const isAdmin = (list) => meta.participants.some((p) => p.admin && ids(p).some((i) => list.includes(i)));
  if (!m.key.fromMe && !sender.includes(owner) && !isAdmin(sender)) throw new Error('Admins only');
  if (needBotAdmin && !isAdmin(me)) throw new Error('Make the bot an admin first');
  return { jid, meta };
}

async function participant(c, action, jid) {
  const g = await group(c);
  if (!jid) throw new Error('Reply to, mention, or type a number');
  const [r] = await c.sock.groupParticipantsUpdate(g.jid, [jid], action);
  if (r?.status && String(r.status) !== '200') throw new Error(`WhatsApp refused (code ${r.status})`);
  return ['Done ✅'];
}

const setting = (value, label) => async (c) => {
  const g = await group(c);
  await c.sock.groupSettingUpdate(g.jid, value);
  return [label];
};

module.exports = {
  addmetaai: (c) => participant(c, 'add', META_AI),
  removemetaai: (c) => participant(c, 'remove', META_AI),
  add: (c) => participant(c, 'add', target(c.m, c.args)),
  kick: (c) => participant(c, 'remove', target(c.m, c.args)),
  promote: (c) => participant(c, 'promote', target(c.m, c.args)),
  demote: (c) => participant(c, 'demote', target(c.m, c.args)),
  mute: setting('announcement', 'Group muted 🔇'),
  unmute: setting('not_announcement', 'Group unmuted 🔊'),
  link: async (c) => {
    const g = await group(c);
    return [`https://chat.whatsapp.com/${await c.sock.groupInviteCode(g.jid)}`];
  },
  tagall: async (c) => {
    const g = await group(c, false);
    const mentions = g.meta.participants.map((p) => p.id);
    await c.sock.sendMessage(g.jid, { text: [c.args.join(' ') || 'Attention everyone', ...mentions.map((j) => `@${num(j)}`)].join('\n'), mentions });
  },
  groupinfo: async (c) => {
    const g = await group(c, false);
    return [g.meta.subject, `Members: ${g.meta.participants.length}`];
  },
  jid: ({ m }) => [m.key.remoteJid],
  time: () => [new Date().toLocaleString('en-KE', { timeZone: 'Africa/Nairobi' })],
  dice: () => [`🎲 ${1 + Math.floor(Math.random() * 6)}`],
  flip: () => [Math.random() < 0.5 ? 'Heads' : 'Tails'],
};
