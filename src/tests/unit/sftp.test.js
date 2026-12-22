import { test } from 'node:test'
import assert from 'node:assert/strict'
import { handleSftp } from '../../client/app/server/session-sftp.js'

function channel (id) {
  const replies = new Map()
  const ws = {
    send (message, notify) {
      assert.equal(notify, false)
      replies.set(message.id, message)
    },
    close () {}
  }
  const send = (action, data) => handleSftp(ws, { action, id, ...data })
  return {
    open: () => send('sftp-new'),
    close: () => send('sftp-destroy'),
    async call (func, uid, ...args) {
      await send('sftp-func', { func, args, uid })
      assert.ok(replies.has(uid), 'No reply for ' + uid)
      return replies.get(uid)
    }
  }
}

test('SFTP returns remote files for each request on a file-only channel', async t => {
  const client = channel('file-channel')
  await client.open()
  t.after(client.close)
  assert.equal((await client.call('connect', 'connect:1', {})).data, 'ok')
  const home = await client.call('getHomeDir', 'getHomeDir:2')
  assert.equal(home.data, '/home/electerm')
  const results = await Promise.all([
    client.call('list', 'list:3', home.data),
    client.call('list', 'list:4', home.data)
  ])
  for (const { data } of results) {
    assert.ok(data.some(file => file.type === 'd' && file.name === 'dev'))
    assert.ok(data.some(file => file.type === '-' && file.name === 'a.js'))
  }
})

test('closing one SFTP tab leaves the other responsive and failed calls get a reply', async t => {
  const first = channel('first')
  const second = channel('second')
  await first.open()
  await second.open()
  t.after(second.close)
  await first.close()
  assert.ok((await first.call('list', 'list:1', '/')).error.message)
  assert.ok((await second.call('unknown', 'unknown:2')).error.message)
  assert.ok((await second.call('list', 'list:3', '/')).data.length)
})
