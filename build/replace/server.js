import express from 'express'
import ws from 'ws'
import { env } from '../vite/common.js'
import { list, change } from './lib/remote-trust.js'
import { remoteViewer } from './server/remote-viewer.js'

// The static deployment has no signaling service. Keep the local demo
// strictly on loopback and accept only WebSockets from this page.
const host = '127.0.0.1'
const port = Number(env.DEV_PORT || 5589)
const origin = `http://${host}:${port}`
const app = express()
function localPage (req) {
  return req.headers.origin === origin && req.headers.host === `${host}:${port}`
}

app.post('/remote-viewer/trust', express.json({ limit: '2kb' }), (req, res) => {
  if (!localPage(req)) return res.sendStatus(403)
  try {
    if (req.body.action === 'forgetServer') change(req.body.server, req.body.fingerprint, true)
    else if (req.body.action !== 'trustedServers') return res.sendStatus(400)
    res.json(list())
  } catch {
    res.sendStatus(400)
  }
})

app.use(express.static('public'))
const server = app.listen(port, host, () => console.log(`server runs on ${origin}`))
const viewers = new ws.Server({
  server,
  path: '/remote-viewer/connect',
  perMessageDeflate: false,
  maxPayload: 128 * 1024,
  verifyClient: ({ req }) => localPage(req)
})
viewers.on('connection', remoteViewer)
