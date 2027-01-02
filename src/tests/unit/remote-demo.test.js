import { test } from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { parseQuickConnect } from '../../client/electerm-react/common/parse-quick-connect.js'
import { stringifyQuickConnect } from '../../client/electerm-react/common/quick-connect-string.js'
import {
  demoHostRequest, disconnectDemoSession, hostAddresses, hostPreferences,
  isDemoRemote, registerDemoViewer, savePreferences, setPassword, startHost,
  stopHost, temporaryPassword
} from '../../client/demo/remote-host.js'

async function demoServer (t) {
  globalThis.window = { et: { isWebApp: true, packInfo: {} }, translate: key => key }
  t.after(() => { delete globalThis.window })
  const vite = await createServer({
    configFile: 'build/replace/vite.js',
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true }
  })
  t.after(() => vite.close())
  return vite
}

test('web sidebar defaults to Remote and still supports custom Themes', async t => {
  const vite = await demoServer(t)
  const common = '/src/client/electerm-react/common/'
  const { normalizeLeftSideBarIcons, leftSidebarIconOptions } = await vite.ssrLoadModule(common + 'left-sidebar-icon-defs.js')
  const { default: settings } = await vite.ssrLoadModule(common + 'setting-list.js')
  const defaults = normalizeLeftSideBarIcons()
  assert.ok(leftSidebarIconOptions.some(icon => icon.id === 'remoteHost' && icon.text === 'Electerm Remote'))
  assert.equal(defaults.filter(id => id === 'remoteHost').length, 1)
  assert.ok(!defaults.includes('terminalThemes'))
  assert.deepEqual(normalizeLeftSideBarIcons(['remoteHost', 'bookmarks']), ['remoteHost', 'bookmarks'])
  const custom = ['terminalThemes', 'bookmarks']
  assert.deepEqual(normalizeLeftSideBarIcons(custom), custom)
  assert.ok(settings().some(item => item.id === 'setting-electerm-remote'))
})

test('default bookmark and generated invitations open the simulated desktop', async t => {
  const vite = await demoServer(t)
  const { default: data } = await vite.ssrLoadModule('/src/client/demo/init-data.js')
  const sample = data.bookmarks.find(item => item.type === 'electerm-remote')
  assert.ok(data.bookmarkGroups.find(group => group.id === 'default').bookmarkIds.includes(sample.id))
  assert.ok(isDemoRemote({ ...sample, srcId: sample.id }))
  assert.ok(!isDemoRemote({ ...sample, srcId: 'user-bookmark' }))
  const first = temporaryPassword()
  assert.equal(temporaryPassword().password, first.password)
  const { password } = temporaryPassword(true)
  assert.notEqual(password, first.password)
  for (const host of hostAddresses()) {
    const link = stringifyQuickConnect({ type: sample.type, host, port: sample.port, password })
    assert.ok(isDemoRemote(parseQuickConnect(link)))
  }
})

test('host previews generate local demo sessions for both internet modes', t => {
  const remoteHost = { step: 'idle', passwordMode: 'temporary', preferences: hostPreferences() }
  globalThis.window = { store: { remoteHost, remoteSessions: [] } }
  t.after(() => { stopHost(); delete globalThis.window })
  const customServer = 'example.test:8443'
  const { port } = remoteHost.preferences
  assert.equal(port, 7443)
  assert.deepEqual(demoHostRequest('addresses'), hostAddresses())
  assert.equal(demoHostRequest('connect'), undefined)
  for (const network of ['official', 'custom']) {
    savePreferences({ ...remoteHost.preferences, network, customServer })
    for (const mode of ['temporary', 'static', 'both']) {
      setPassword(mode === 'temporary' ? null : 'sample-password', mode === 'both')
      startHost()
      const { link, password } = remoteHost.invitation
      const tab = parseQuickConnect(link)
      assert.equal(tab.host, network === 'official' ? 'remote.electerm.org' : 'example.test')
      assert.ok(isDemoRemote(tab))
      assert.ok(!isDemoRemote({ ...tab, remoteRoom: 'a'.repeat(32) }))
      assert.equal(!!password, mode !== 'static')
      if (mode !== 'temporary') {
        assert.equal(link, demoHostRequest('staticLink', network === 'official' ? 'official' : customServer))
      }
      stopHost()
      assert.equal(remoteHost.invitation, null)
    }
  }
})

test('host cancels pending connections and keeps incoming and outgoing sessions separate', t => {
  const store = { remoteHost: { step: 'idle' }, remoteSessions: [] }
  globalThis.window = { store }
  t.after(() => { delete globalThis.window })
  t.mock.timers.enable({ apis: ['setTimeout'] })
  setPassword('sample-password', false)
  assert.deepEqual(store.remoteHost, { step: 'idle', passwordMode: 'static' })
  startHost()
  assert.equal(store.remoteHost.step, 'listening')
  stopHost()
  t.mock.timers.tick(3000)
  assert.equal(store.remoteHost.step, 'idle')
  assert.equal(store.remoteSessions.length, 0)

  const disconnect = t.mock.fn()
  const unregister = registerDemoViewer('tab', 'demo', disconnect)
  startHost()
  t.mock.timers.tick(3000)
  assert.equal(store.remoteHost.step, 'connected')
  const [outgoing, incoming] = store.remoteSessions
  assert.ok(incoming.incoming)
  disconnectDemoSession(incoming.id)
  assert.equal(store.remoteHost.step, 'listening')
  stopHost()
  assert.deepEqual(store.remoteSessions, [outgoing])
  assert.ok(disconnectDemoSession(outgoing.id))
  assert.equal(disconnect.mock.callCount(), 1)
  unregister()
  assert.equal(store.remoteSessions.length, 0)
  assert.equal(disconnectDemoSession('other-viewer'), false)
})
