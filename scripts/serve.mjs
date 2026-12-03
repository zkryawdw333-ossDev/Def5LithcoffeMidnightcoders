// Serveur local de la démo : http://localhost:5173
// La démo importe le paquet npm publié (CDN jsDelivr). En local, cette URL est
// redirigée vers dist/index.js : c'est exactement le fichier publié sur npm.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const port = Number(process.env.PORT) || 5173;
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css' };
const CDN = /https:\/\/cdn\.jsdelivr\.net\/npm\/litha-cafe-loader@[^/"]+\/dist\/index\.js/g;

createServer(async (req, res) => {
  let path = normalize(decodeURIComponent(new URL(req.url, 'http://x').pathname));
  if (path === '/' || path === '/index.html') path = '/demo/index.html';
  if (!path.startsWith('/demo/') && !path.startsWith('/dist/')) { res.writeHead(404).end('Not found'); return; }
  const file = join(root, path);
  try {
    let body = await readFile(file);
    if (path === '/demo/index.html') body = body.toString().replace(CDN, '/dist/index.js');
    res.writeHead(200, { 'Content-Type': `${types[extname(file)] || 'application/octet-stream'}; charset=utf-8` }).end(body);
  } catch {
    res.writeHead(404).end('Not found');
  }
}).listen(port, () => console.log(`Démo disponible sur http://localhost:${port}`));
