import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';

const assets = new Map([
  ['/', ['index.html', 'text/html']],
  ['/style.css', ['style.css', 'text/css']],
  ['/main.js', ['main.js', 'text/javascript']],
  ['/queue-policy.js', ['queue-policy.js', 'text/javascript']],
  ['/tickets.js', ['tickets.js', 'text/javascript']],
  ['/samples.js', ['samples.js', 'text/javascript']],
]);
const port = Number(process.env.PORT ?? 4173);
const server = createServer(async (request, response) => {
  const asset = assets.get(request.url?.split('?')[0]);
  if (request.method !== 'GET' || !asset) {
    response.writeHead(404).end('Not found');
    return;
  }
  try {
    const [file, contentType] = asset;
    const contents = await readFile(new URL('../dist/' + file, import.meta.url));
    response.writeHead(200, {
      'Content-Type': contentType + '; charset=utf-8',
      'X-Content-Type-Options': 'nosniff',
      'Content-Security-Policy': "default-src 'self'; object-src 'none'; base-uri 'none'",
    }).end(contents);
  } catch {
    response.writeHead(500).end('Build the app first with npm run build.');
  }
});
server.listen(port, '127.0.0.1', () => {
  const address = server.address();
  console.log('RelayDesk is listening at http://127.0.0.1:' + address.port);
});
