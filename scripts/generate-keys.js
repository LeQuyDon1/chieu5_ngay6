const { generateKeyPairSync } = require('crypto');
const fs = require('fs');
const path = require('path');

const outDir = path.join(process.cwd(), 'keys');
if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

const { publicKey, privateKey } = generateKeyPairSync('rsa', { modulusLength: 2048 });

fs.writeFileSync(path.join(outDir, 'private.pem'), privateKey.export({ type: 'pkcs1', format: 'pem' }));
fs.writeFileSync(path.join(outDir, 'public.pem'), publicKey.export({ type: 'spki', format: 'pem' }));

console.log('Wrote keys to', outDir);
