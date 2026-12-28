import express from 'express'
import ws from 'ws'
import { env } from '../vite/common.js'
import { remoteViewer } from './server/remote-viewer.js'

// The static deployment has no signaling service. Keep the local demo
// strictly on loopback and accept only WebSockets from this page.
const host = '127.0.0.1'
const port = Number(env.DEV_PORT || 5589)
const origin = `http://${host}:${port}`
const app = express()
app.use(express.static('public'))
const server = app.listen(port, host, () => console.log(`server runs on ${origin}`))
const viewers = new ws.Server({
  server,
  path: '/remote-viewer/connect',
  perMessageDeflate: false,
  maxPayload: 128 * 1024,
  verifyClient: ({ req }) => req.headers.origin === origin && req.headers.host === `${host}:${port}`
})
viewers.on('connection', remoteViewer)
