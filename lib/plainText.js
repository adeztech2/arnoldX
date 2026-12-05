import { withCard } from './adezCard.js';
// Strips box/table borders from everything the bot sends
export function plain(text) {
  if (text.includes('│◦➛')) return text; // keep the full menu table
  if (!/^[ \t>*_]*[╭╰│┃┏┗┣╔╚╠║┌└├]/m.test(text)) return text;
  const out = [];
  for (let line of text.split('\n')) {
    const head = line.match(/^[ \t*_]*[╭┏╔┌][─━═]*[❏『「\[ ]*(.*)$/u);
    if (head) {
      const title = head[1].replace(/[「」『』\[\]❏*─━═╮┓╗┐]/gu, '').trim();
      if (title) out.push(`*${title}*`);
      continue;
    }
    if (/^[ \t*_]*[╰┗╚└┣╠├]/u.test(line)) {
      const rest = line.replace(/^[ \t*_]*[╰┗╚└┣╠├][─━═┴┼╩╬╯┛╝┘┤┫╣]*/u, '').replace(/[「」『』❏]/gu, '').trim();
      if (rest) out.push(rest);
      continue;
    }
    out.push(line.replace(/^[ \t]*[│┃║](?:[ \t]*(?:├|└)[─]*)?[ \t]?/u, ''));
  }
  return out.join('\n').replace(/\n{3,}/g, '\n\n').trim();
}

const KEYS = new Set(['text', 'caption', 'conversation', 'contentText']);

function clean(value, depth = 0) {
  if (!value || typeof value !== 'object' || ArrayBuffer.isView(value) || depth > 8) return value;
  const copy = Array.isArray(value) ? [...value] : Object.create(Object.getPrototypeOf(value), Object.getOwnPropertyDescriptors(value));
  for (const key of Object.keys(copy)) {
    const v = copy[key];
    if (typeof v === 'string') { if (KEYS.has(key)) copy[key] = plain(v); }
    else if (v && typeof v === 'object' && (Array.isArray(v) || Object.keys(v).length) && !('pipe' in v)) copy[key] = clean(v, depth + 1);
  }
  return copy;
}

export function usePlainText(client) {
  const send = client.sendMessage.bind(client);
  const relay = client.relayMessage.bind(client);
  client.sendMessage = (jid, content, ...rest) => send(jid, withCard(clean(content)), ...rest);
  client.relayMessage = (jid, message, ...rest) => relay(jid, clean(message), ...rest);
}
