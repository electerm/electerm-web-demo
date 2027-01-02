import data from '../../src/client/demo/init-data'
import { langMap, loadLanguage } from '../../src/client/demo/locales.js'
import {
  funcs1,
  funcs2
} from '../../src/client/demo/run-sync.js'
import { dbAction } from '../../src/client/demo/db.js'
import { FakeWs } from '../../src/client/demo/ws.js'
import { demoHostRequest } from '../../src/client/demo/remote-host.js'
import { onRemoteDesktop, remoteViewer, remoteViewerActivity, remoteViewerError } from './client.ts'
import { webLaunch } from './web-launch.ts'

window.WebSocket = FakeWs

export const api = {
  onRemoteDesktop,
  remoteViewerActivity,
  remoteViewerError,
  getZoomFactor: () => 1,
  layoutRect: (element: Element) => element.getBoundingClientRect(),
  setZoomFactor: () => {},
  openDialog: (opts: object) => {
    return new Promise(resolve => {
      function handleDialogEvent ({ data, source }: MessageEvent) {
        if (source !== window || (data?.type !== 'handleDialog' && data?.type !== 'closeDialog')) return
        window.removeEventListener('message', handleDialogEvent)
        resolve(data.type === 'handleDialog' ? data.data : false)
      }
      window.addEventListener('message', handleDialogEvent)
      window.postMessage({ type: 'openDialog', data: opts }, window.location.origin)
    })
  },
  ipcOnEvent () {},
  ipcOffEvent () {},
  runGlobalAsync: async (func: string, ...args: unknown[]) => {
    if (func === 'remoteDesktop') {
      const action = String(args[0])
      return demoHostRequest(action, args[2]) ?? remoteViewer(action, String(args[1]), args[2])
    }
    if (func === 'initCommandLine') return webLaunch(window.location.search)
    if (func === 'loadInitData' && Array.isArray(args[0])) {
      const tables = Object.fromEntries(args[0].map(name => [name, { rows: dbAction(name, 'find', {}) }]))
      return { tables }
    }
    if (func === 'setTitle') {
      document.title = String(args[0])
    } else if (func === 'checkMigrate') {
      return Promise.resolve(false)
    } else if (func === 'openNewInstance') {
      return window.open(String(args[0]), '_blank')
    } else if (func === 'closeApp') {
      return window.close()
    } else if (func === 'restart') {
      return window.location.reload()
    } else if (func === 'init') {
      await loadLanguage(data.config.language)
      return { config: data.config, isPortable: true, langs: window.et.langs, langMap }
    } else if (func === 'listItermThemes') {
      return (await import('@electerm/electerm-themes/dist/index.mjs')).default
    } else if (
      typeof funcs1[func] !== 'undefined'
    ) {
      return Promise.resolve(funcs1[func])
    } else if (
      typeof funcs2[func] !== 'undefined'
    ) {
      return Promise.resolve(args[0])
    } else if (func === 'dbAction') {
      return Promise.resolve(
        dbAction(...args)
      )
    } else if (func === 'toCss') {
      return (await import('../../src/client/demo/css.js')).css
    } else if (func === 'fetch') {
      return Promise.resolve(
        'v0.0.0'
      )
    }
    return window.wsFetch({
      action: 'runSync',
      args,
      func
    })
  },
  runSync: (func: string, ...args: unknown[]) => {
    if (func === 'isMaximized' || func === 'isSystemTitleBar') {
      return false
    } else if (func === 'isSecondInstance') {
      return false
    } else if (func === 'windowMove') {
      return false
    } else if (func === 'nodePtyCheck') {
      return true
    } else if (func === 'getLoadTime' || func === 'setLoadTime') {
      return 0
    } else if (
      typeof funcs1[func] !== 'undefined'
    ) {
      return Promise.resolve(funcs1[func])
    } else if (
      typeof funcs2[func] !== 'undefined'
    ) {
      return Promise.resolve(args[0])
    }
    return window.wsFetch({
      action: 'runSync',
      args,
      func
    })
  }
}

window.api = api
