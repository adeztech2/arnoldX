import fs from 'fs';
import path from 'path';
import zlib from 'zlib';

let tried = false;

// Restores an ADEZ;;;... SESSION from the environment, once per start
export function restoreEnvSession(dir) {
  const raw = (process.env.SESSION || '').trim();
  if (tried || !raw) return;
  tried = true;
  if (['creds.json', 'auth.db'].some((f) => fs.existsSync(path.join(dir, f)))) return;
  try {
    const [head, data] = raw.split(';;;');
    if (head !== 'ADEZ' || !data) throw new Error('SESSION must start with ADEZ;;;');
    const archive = JSON.parse(zlib.gunzipSync(Buffer.from(data, 'base64')).toString());
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'creds.json'), Buffer.from(archive.files['creds.json'], 'base64'));
    console.log('SESSION restored');
  } catch (e) {
    console.log('SESSION error:', e.message);
  }
}
