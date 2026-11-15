import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join, normalize, sep } from 'node:path';

const root = dirname(fileURLToPath(import.meta.url));
const port = Number(process.env.PORT || 3000);
const mime = { '.html': 'text/html', '.css': 'text/css', '.js': 'text/javascript' };

createServer(async (request, response) => {
  const path = decodeURIComponent(new URL(request.url, 'http://localhost').pathname);
  if (request.method !== 'GET' || !(/^\/(?:$|index\.html$|style\.css$|script\.js$|library\/[\w/-]+\.js$)/.test(path))) {
    response.writeHead(404).end('Not found');
    return;
  }
  const filename = normalize(join(root, path === '/' ? 'index.html' : path.slice(1)));
  if (!filename.startsWith(root + sep) && filename !== join(root, 'index.html')) {
    response.writeHead(403).end('Forbidden');
    return;
  }
  try {
    const body = await readFile(filename);
    const ext = filename.slice(filename.lastIndexOf('.'));
    response.writeHead(200, { 'Content-Type': `${mime[ext] || 'application/octet-stream'}; charset=utf-8` }).end(body);
  } catch {
    response.writeHead(404).end('Not found');
  }
}).listen(port, '127.0.0.1', () => console.log(`Відкрийте http://localhost:${port}`));
