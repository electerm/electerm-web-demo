// The host preview is local to this page. Never open a peer, request screen
// capture, or retain the password entered in the settings form.
const addresses = ['192.168.56.10', '192.168.56.20']
const viewerId = 'demo-remote-viewer'
const viewers = new Map()
let pendingViewer
let invitation
let sequence = 0

export function hostAddresses () {
  return addresses.slice()
}

// Only the sample bookmark and invitations generated here use the demo
// desktop. A user-created bookmark for the same IP still uses the viewer.
export function isDemoRemote (tab) {
  return addresses.includes(tab.host) &&
    (tab.srcId === 'demo-electerm-remote' || /^Demo-\d{8}$/.test(tab.password))
}

export function temporaryPassword (rotate) {
  if (rotate || !invitation || invitation.expiresAt <= Date.now()) {
    invitation = {
      password: 'Demo-' + String(++sequence).padStart(8, '0'),
      expiresAt: Date.now() + 5 * 60 * 1000
    }
  }
  return invitation
}

export function savePreferences (preferences) {
  window.store.remoteHost.preferences = preferences
}

export function setPassword (password, allowTemporary) {
  window.store.remoteHost.passwordMode = password === null
    ? 'temporary'
    : allowTemporary ? 'both' : 'static'
  return true
}

export function startHost () {
  const { store } = window
  if (store.remoteHost.step !== 'idle') return
  store.remoteHost.step = 'listening'
  pendingViewer = setTimeout(() => {
    store.remoteSessions.push({
      id: viewerId,
      incoming: true,
      address: '192.168.56.42',
      connectedAt: Date.now()
    })
    store.remoteHost.step = 'connected'
  }, 2000)
}

export function registerDemoViewer (tabId, address, disconnect) {
  const id = 'demo-remote-tab-' + tabId
  viewers.set(id, disconnect)
  window.store.remoteSessions.push({ id, tabId, address, incoming: false, connectedAt: Date.now() })
  return () => {
    viewers.delete(id)
    removeSession(id)
  }
}

function removeSession (id) {
  const { store } = window
  store.remoteSessions = store.remoteSessions.filter(session => session.id !== id)
}

export function disconnectDemoSession (id) {
  if (id === viewerId) {
    removeSession(id)
    window.store.remoteHost.step = 'listening'
  } else if (viewers.has(id)) {
    viewers.get(id)()
  } else return false
  return true
}

export function stopHost () {
  clearTimeout(pendingViewer)
  removeSession(viewerId)
  window.store.remoteHost.step = 'idle'
}
