// Starts the built Next.js app behind the HostEurope Apache proxy.
import { createServer } from 'node:http'
import next from 'next'

const port = Number(process.env.PORT || 3201)
const app = next({ dev: false, dir: process.cwd() })
const handle = app.getRequestHandler()
await app.prepare()

createServer((req, res) => {
  // Apache's [P] rule replaces Host with 127.0.0.1:<port> and passes the public
  // name in X-Forwarded-Host. Restore it, so same-origin checks and redirects work.
  // Apache appends to any value the visitor sent, so only the last one is trusted.
  const forwarded = req.headers['x-forwarded-host']
  if (forwarded) {
    const host = String(forwarded).split(',').pop().trim()
    req.headers.host = host
    req.headers['x-forwarded-host'] = host
    req.headers['x-forwarded-proto'] = 'https'
  }
  handle(req, res)
}).listen(port, '127.0.0.1', () => console.log(`listening on 127.0.0.1:${port}`))
