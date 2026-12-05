// Keeps the last 300 log lines in memory for the status page
const lines = [];

for (const stream of [process.stdout, process.stderr]) {
  const write = stream.write.bind(stream);
  stream.write = (chunk, ...rest) => {
    const text = String(chunk)
      .replace(/\x1b\[[0-9;]*[A-Za-z]/g, '')
      .replace(/(ADEZ|KEITH);;;\S+/g, '[session hidden]')
      .replace(/postgres(ql)?:\/\/\S+/g, '[database hidden]');
    for (const line of text.split('\n')) {
      if (line.trim()) lines.push(`${new Date().toLocaleTimeString('en-GB', { timeZone: 'Africa/Nairobi' })}  ${line.slice(0, 500)}`);
    }
    if (lines.length > 300) lines.splice(0, lines.length - 300);
    return write(chunk, ...rest);
  };
}

export const getLogs = () => lines;
