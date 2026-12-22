/**
 * communication between webview and app
 * run functions in seprate process, avoid using electron.remote directly
 */

import { handleSftp } from './session-sftp.js'
import {
  transfer,
  onDestroyTransfer
} from './remote-common.js'
import { Transfer } from './transfer.js'
import fs from './fs.js'
import fetch from './fetch.js'
import sync from './sync.js'
import {
  createTerm,
  testTerm,
  resize,
  runCmd,
  execCmd,
  toggleTerminalLog,
  toggleTerminalLogTimestamp
} from './terminal-api.js'
import { runSync } from '../../demo/run-sync.js'
import { handleTerminalInput } from '../../demo/fake-shell.js'

self.upgradeInsts = {}

// for remote sessions
self.sessions = {}

export default function initWs (ws, data) {
  const { url } = ws
  if (url.includes('/terminals/')) {
    // Interactive fake shell: data is raw keystrokes (string). The shell
    // owns echo + line editing + history,FS,cmds (see demo/fake-shell.js).
    // data may arrive as {data} event object when routed via worker, or as
    // raw string when sent directly through FakeWs.
    const raw = typeof data === 'string'
      ? data
      : (data && typeof data.data === 'string' ? data.data : null)
    if (raw !== null) {
      handleTerminalInput(ws, raw)
      return
    }
    // Non-string payload on a terminal socket (e.g. zmodem events): ignore
    return
  }

  const msg = data.data ? JSON.parse(data.data) : JSON.parse(data || '{}')
  if (url.includes('/sftp/')) {
    return handleSftp(ws, msg)
  }

  // transfer function
  if (url.includes('/transfer/')) {
    const { action } = msg

    if (action === 'transfer-new') {
      const { sftpId, id } = msg
      transfer(id, sftpId, new Transfer({ ...msg, ws }))
    } else if (action === 'transfer-func') {
      const { id, func, args, sftpId } = msg
      if (func === 'destroy') {
        return onDestroyTransfer(id, sftpId)
      }
      transfer(id, sftpId)?.[func](...args)
    }
    // end
  }

  // upgrade todo

  // common functions
  if (url.includes('/common/')) {
    const { action } = msg
    if (action === 'ssh-algorithms') {
      // The demo shell runs in the browser and has no SSH transport.
      ws.send({ id: msg.id, data: null }, false)
    } else if (action === 'fetch') {
      fetch(ws, msg)
    } else if (action === 'sync') {
      sync(ws, msg)
    } else if (action === 'fs') {
      fs(ws, msg)
    } else if (action === 'create-terminal') {
      createTerm(ws, msg)
    } else if (action === 'test-terminal') {
      testTerm(ws, msg)
    } else if (action === 'resize-terminal') {
      resize(ws, msg)
    } else if (action === 'toggle-terminal-log') {
      toggleTerminalLog(ws, msg)
    } else if (action === 'toggle-terminal-log-timestamp') {
      toggleTerminalLogTimestamp(ws, msg)
    } else if (action === 'run-cmd') {
      runCmd(ws, msg)
    } else if (action === 'exec-cmd') {
      execCmd(ws, msg)
    } else if (action === 'runSync') {
      runSync(ws, msg)
    }
  }
  // end
}
