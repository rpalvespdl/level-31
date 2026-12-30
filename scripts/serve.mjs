/** Serve dist/ em /level-31/, tal como o GitHub Pages. */
import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json' }
createServer(async (q, r) => {
  const path = normalize(new URL(q.url, 'http://x').pathname)
  if (!path.startsWith('/level-31/')) { r.writeHead(302, { location: '/level-31/' }).end(); return }
  const f = path.slice(10) || 'index.html'
  try { const b = await readFile(join('dist', f)); r.writeHead(200, { 'content-type': TYPES[extname(f)] ?? 'application/octet-stream' }).end(b) } catch { r.writeHead(404).end('404') }
}).listen(4173, () => console.log('http://localhost:4173/level-31/'))
