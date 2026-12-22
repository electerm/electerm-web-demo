/**
 * common functions for remote process handling,
 * for sftp, terminal and transfer
 */

// The web renderer assigns a unique ID to each file channel. It does not
// send an SSH sessionId, and a file-only bookmark needs no running shell.
export const sftps = new Map()

export function session (sessionId) {
  return self.sessions[sessionId]
}

export function terminals (id, sessionId, inst) {
  const ss = session(sessionId)
  if (!ss) {
    return
  }
  if (inst) {
    ss.terminals[id] = inst
    return inst
  }
  return ss.terminals[id]
}

export function transfer (id, sftpId, inst) {
  const client = sftps.get(sftpId)
  if (!client) return
  if (inst) client.transfers[id] = inst
  return client.transfers[id]
}

export function onDestroyTransfer (id, sftpId) {
  const client = sftps.get(sftpId)
  if (!client) return
  client.transfers[id]?.destroy()
  delete client.transfers[id]
}
