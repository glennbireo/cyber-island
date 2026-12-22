// Tiny static file server for the golden tests. No dependencies.
// Usage: node tests/support/static-server.mjs <folder> <port>
// Serves legacy/site today and the Next.js static export (out/) later.
// "/tuk" falls back to "/tuk.html" and "/tuk/" to "/tuk/index.html", as static hosts do.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';

const [dir = 'legacy/site', port = '4173'] = process.argv.slice(2);
const root = path.resolve(dir);
const types = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.txt': 'text/plain; charset=utf-8',
  '.woff2': 'font/woff2',
  '.woff': 'font/woff',
  '.ttf': 'font/ttf',
};

const find = (urlPath) => {
  const p = path.join(root, decodeURIComponent(urlPath));
  if (!p.startsWith(root)) return null;
  for (const c of [p, path.join(p, 'index.html'), `${p}.html`]) {
    if (fs.existsSync(c) && fs.statSync(c).isFile()) return c;
  }
  return null;
};

const server = http.createServer((req, res) => {
    const file = find(new URL(req.url, 'http://localhost').pathname);
    if (!file) {
      const notFound = path.join(root, '404.html');
      res.writeHead(404, { 'content-type': types['.html'] });
      return fs.existsSync(notFound) ? fs.createReadStream(notFound).pipe(res) : res.end('Not found');
    }
    res.writeHead(200, { 'content-type': types[path.extname(file)] || 'application/octet-stream', 'cache-control': 'no-store' });
    fs.createReadStream(file).pipe(res);
});
server.on('error', (e) => {
  console.error(e.code === 'EADDRINUSE' ? `Port ${port} is already in use. Close the other program or pass another port.` : e.message);
  process.exit(1);
});
server.listen(Number(port), '127.0.0.1', () => console.log(`Serving ${root} at http://127.0.0.1:${port}/`));
