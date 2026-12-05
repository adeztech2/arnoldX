import fs from 'fs';

let thumbnail;
try { thumbnail = fs.readFileSync(new URL('../public/card.jpg', import.meta.url)); } catch {}

export const adezCard = {
  title: 'ADEZ TECH BETA TEST',
  body: 'View details',
  thumbnail,
  mediaType: 1,
  sourceUrl: 'https://wa.me/254111783552',
  renderLargerThumbnail: false
};

// Puts the ADEZ TECH card on top of plain text replies
export function withCard(content) {
  if (typeof content?.text !== 'string' || content.edit || content.contextInfo?.externalAdReply) return content;
  return { ...content, contextInfo: { ...content.contextInfo, externalAdReply: adezCard } };
}
