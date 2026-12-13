// Run from any directory after building frontend/dist with --mode theme-preview.
import { createReadStream, existsSync, readFileSync, statSync } from 'node:fs'
import { createServer, request } from 'node:http'
import { extname, resolve, sep } from 'node:path'
import { fileURLToPath } from 'node:url'

const funding = process.argv.includes('--funding')
const port = funding ? 8012 : 8011
const host = (funding ? 'test.localhost:' : 'demo.localhost:') + port
const home = funding ? '/crm/funding-cases' : '/crm/components'
const dist = fileURLToPath(new URL('../dist/', import.meta.url))
const prefix = '/assets/crm/frontend/'
const entry = resolve(dist, 'index.html')
if (!existsSync(entry)) {
  console.error('Build the gallery first with yarn vite build --mode theme-preview in frontend/.')
  process.exit(1)
}

// The bench renders the user's boot data and permissions. Replace only its Vite entry assets.
const viteTags = /<script\b[^>]*\bsrc="\/assets\/crm\/frontend\/[^"]+"[^>]*><\/script>|<link\b[^>]*\bhref="\/assets\/crm\/frontend\/[^"]+"[^>]*>/g
const isEntry = tag => /\b(?:type="module"|rel="(?:stylesheet|modulepreload)")/.test(tag)
const tags = (readFileSync(entry, 'utf8').match(viteTags) || []).filter(isEntry)
if (!tags.some(tag => tag.includes('type="module"'))) throw new Error('Missing CRM preview entry module')

const mime = {
  '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml',
  '.json': 'application/json', '.webmanifest': 'application/manifest+json',
  '.webp': 'image/webp', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.woff2': 'font/woff2', '.woff': 'font/woff',
}
function asset(req, res, pathname) {
  const file = resolve(dist, pathname.slice(prefix.length))
  if (!file.startsWith(resolve(dist) + sep) || !['HEAD', 'GET'].includes(req.method)) {
    res.writeHead(404).end()
    return
  }
  const stat = statSync(file, { throwIfNoEntry: false })
  if (!stat?.isFile()) return res.writeHead(404).end()
  res.writeHead(200, {
    'content-type': mime[extname(file)] || 'application/octet-stream',
    'content-length': stat.size, 'cache-control': 'no-cache',
  })
  if (req.method === 'HEAD') return res.end()
  createReadStream(file).on('error', () => res.destroy()).pipe(res)
}

const server = createServer((req, res) => {
  if (req.headers.host !== host) return res.writeHead(421).end()
  let pathname
  try { pathname = decodeURIComponent(new URL(req.url, 'http://' + host).pathname) }
  catch { return res.writeHead(400).end() }
  if (pathname.includes('\0')) return res.writeHead(400).end()
  if (pathname.startsWith(prefix)) return asset(req, res, pathname)
  if (pathname === '/') return res.writeHead(302, { location: home }).end()

  const crmPage = req.method === 'GET' && (pathname === '/crm' || pathname.startsWith('/crm/'))
  const headers = { ...req.headers, host }
  if (crmPage) headers['accept-encoding'] = 'identity'
  const upstream = request({ hostname: '127.0.0.1', port: 8000, path: req.url, method: req.method, headers }, reply => {
    reply.on('error', () => res.destroy())
    const guest = !/(?:^|;\s*)sid=(?!Guest(?:;|$))[^;]+/.test(req.headers.cookie || '')
    if (crmPage && guest && [401, 403].includes(reply.statusCode)) {
      reply.resume()
      return res.writeHead(302, { location: '/login?redirect-to=' + encodeURIComponent(req.url) }).end()
    }
    if (!crmPage || reply.statusCode !== 200 || !reply.headers['content-type']?.includes('text/html')) {
      res.writeHead(reply.statusCode, reply.headers)
      return reply.pipe(res)
    }
    const chunks = []
    reply.on('data', chunk => chunks.push(chunk))
    reply.on('end', () => {
      const html = Buffer.concat(chunks).toString('utf8')
        .replace(viteTags, tag => isEntry(tag) || tag.includes('/registerSW.js') ? '' : tag)
        .replace('</head>', () => tags.join('\n') + '</head>')
      const headers = { ...reply.headers, 'cache-control': 'no-store' }
      for (const key of ['content-length', 'transfer-encoding', 'etag']) delete headers[key]
      res.writeHead(200, headers).end(html)
    })
  })
  upstream.on('error', () => {
    if (!res.headersSent) res.writeHead(502)
    res.end('Start the local CRM bench on port 8000 with docker compose up -d in frappe-funding-app.')
  })
  req.pipe(upstream)
})

server.on('error', error => {
  console.error(error.code === 'EADDRINUSE' ? 'Port 8011 is already in use.' : error.message)
  process.exit(1)
})
server.listen(port, '127.0.0.1', () => console.log('Theme preview: http://' + host + home))
