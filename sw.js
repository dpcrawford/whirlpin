// Keeps a copy of Whirlpin so it opens without a connection. Online, the newest version always comes first.
const KEEP = 'whirlpin-', NOW = KEEP + '1', FILES = ['./', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png', 'icon-maskable.png']
addEventListener('install', e => e.waitUntil(caches.open(NOW).then(c => c.addAll(FILES)).then(() => skipWaiting())))
// other games share this website, so only ever clear this game's own copies
addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(k => k.startsWith(KEEP) && k !== NOW).map(k => caches.delete(k)))).then(() => clients.claim())))
addEventListener('fetch', e => {
  const r = e.request, here = new URL(registration.scope), at = new URL(r.url)
  if (r.method !== 'GET' || at.origin !== here.origin || !at.pathname.startsWith(here.pathname)) return
  const page = at.pathname === here.pathname || at.pathname === here.pathname + 'index.html', key = page ? './' : r
  e.respondWith(caches.open(NOW).then(async c => {
    try { const got = await fetch(r); if (got.ok) e.waitUntil(c.put(key, got.clone())); return got } catch (err) { const old = await c.match(key); if (old) return old; throw err }
  }))
})
