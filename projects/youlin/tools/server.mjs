import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
import { gzipSync } from 'node:zlib'
const port = Number(process.env.PORT || 3000)
createServer(async (req, res) => {
  const path = req.url.split('?')[0]
  if (path === '/favicon.ico') {
    res.writeHead(204)
    res.end()
    return
  }
  if (!['/', '/index.html', '/youlin.html'].includes(path)) {
    res.writeHead(404)
    res.end('Not found')
    return
  }
  try {
    const content = await readFile(new URL('../dist/index.html', import.meta.url))
    const encoding = (req.headers['accept-encoding'] || '').includes('gzip') ? 'gzip' : 'identity'
    res.writeHead(200, {
      'Content-Type': 'text/html; charset=UTF-8',
      'Cache-Control': 'no-cache',
      'Content-Encoding': encoding,
      ...(path === '/youlin.html' ? { 'Content-Disposition': 'attachment; filename=youlin.html' } : {}),
    })
    res.end(encoding === 'gzip' ? gzipSync(content) : content)
  } catch {
    res.writeHead(503)
    res.end('Run npm run build first.')
  }
}).listen(port, '0.0.0.0', () => console.log('Youlin preview running on port ' + port))
