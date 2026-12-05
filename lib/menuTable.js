export const menuTable = (title, commands) => [
  `╭────「 ${title} 」───┈⊷`,
  '│◦➛╭───────────────',
  ...commands.map((c, i) => `│◦➛ ${i + 1}. ${c}`),
  '│◦➛╰─────────────',
  '╰──────────────┈⊷'
].join('\n');
