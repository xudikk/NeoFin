// Darslik rasmlarini qabul qilib public/img ga yozadi. Tartibi: src/guide/thumbs.js boshidagi izoh.
import { createServer } from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';
const dir = new URL('../public/img/', import.meta.url); mkdirSync(dir, { recursive: true });
createServer((q, s) => {
  s.setHeader('Access-Control-Allow-Origin', 'http://localhost:1420');
  const name = q.url.slice(1);
  if (q.method !== 'POST' || !/^[a-z]+$/.test(name)) { s.writeHead(400).end(); return; }
  const b = []; q.on('data', (x) => b.push(x)).on('end', () => { writeFileSync(new URL(`${name}.webp`, dir), Buffer.concat(b)); s.end('ok'); });
}).listen(1421, '127.0.0.1', () => console.log('public/img: tayyor, 1421-port'));
setTimeout(() => process.exit(0), 10 * 60 * 1000); // unutilib qolmasin
