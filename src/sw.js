/* Service worker. A lista de ficheiros e a versão são injetadas no build (vite.config.ts). */
const VERSION = '__VERSION__', FILES = __FILES__
const CACHE = `l31-${VERSION}`

self.addEventListener('install', e => e.waitUntil((async () => {
  // Durante uma publicação, o servidor pode ainda dar a página antiga. Guardá-la com os ficheiros novos deixava
  // a app em branco, por isso a instalação falha, a versão atual continua e o browser tenta mais tarde.
  const page = await fetch(`./index.html?v=${VERSION}`, { cache: 'reload' })
  if (!page.ok || !(await page.clone().text()).includes(`content="${VERSION}"`)) throw new Error('A página e o service worker são de versões diferentes.')
  const cache = await caches.open(CACHE)
  await cache.addAll(FILES.map(f => new Request(f, { cache: 'reload' })))
  await cache.put('./index.html', page)
})()))
self.addEventListener('activate', e => e.waitUntil((async () => {
  for (const k of await caches.keys()) if (k.startsWith('l31-') && k !== CACHE && k !== 'l31-shared') await caches.delete(k)
  await self.clients.claim()
})()))
self.addEventListener('message', e => { if (e.data === 'update') self.skipWaiting() })

self.addEventListener('fetch', e => {
  const url = new URL(e.request.url)
  if (url.origin !== location.origin) return
  if (e.request.method === 'POST' && url.pathname.endsWith('/share')) return e.respondWith(receiveShare(e.request))
  if (e.request.method !== 'GET') return
  e.respondWith((async () => {
    const cache = await caches.open(CACHE)
    // Navegações usam sempre a página em cache: a app abre igual com ou sem rede.
    const hit = await cache.match(e.request.mode === 'navigate' ? './index.html' : e.request, { ignoreSearch: true })
    return hit ?? fetch(e.request)
  })())
})

/** Partilha vinda de outra app (Android): guarda o texto e abre o ecrã de importação. */
async function receiveShare(request) {
  const form = await request.formData(), file = form.get('file')
  const text = file && typeof file !== 'string' && file.size ? await file.text() : [form.get('text'), form.get('url')].filter(Boolean).join('\n')
  await (await caches.open('l31-shared')).put('./shared', new Response(text))
  return Response.redirect('./#/content/shared', 303)
}
