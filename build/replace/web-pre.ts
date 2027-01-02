import * as path from './path.ts'
import '../../src/client/demo/fs.js'
import * as constants from '../../src/client/demo/runtime-constants.js'

const {
  ipcOnEvent,
  ipcOffEvent,
  runGlobalAsync,
  getZoomFactor,
  setZoomFactor,
  runSync
} = window.api

window.log = window.console
let revision = 0
export const pre = {
  join: path.join,
  basename: path.basename,
  extIconPath: window.et.extIconPath || '/icons/',
  homeOrTmp: '/home/electerm',
  fsFunctions: [
    'readdirOnly',
    'readdirAndFiles',
    'run',
    'runWinCmd',
    'access',
    'statAsync',
    'lstatAsync',
    'cp',
    'mv',
    'mkdir',
    'touch',
    'chmod',
    'rename',
    'unlink',
    'rmrf',
    'readdirAsync',
    'readFile',
    'readFileAsBase64',
    'writeFile',
    'openFile',
    'zipFolder',
    'unzipFile',
    'readCustom',
    'exists',
    'readdir',
    'mkdir',
    'realpath',
    'statCustom',
    'openCustom',
    'closeCustom',
    'writeCustom',
    'getFolderSize'
  ],
  osInfoData: {
    os: 'Linux',
    osArch: 'x64'
  },
  ...constants,
  sep: '/',
  versions: {
    node: '18'
  },
  env: {
    demo: true
  },
  resolve: (...args: string[]) => {
    return path.resolve(...args.map(d => d || ''))
  },
  transferKeys: [
    'pause',
    'resume',
    'destroy'
  ],
  osInfo: () => ([]),
  readClipboard: () => {
    return window.et.clipboard || ''
  },

  getClipboardRevision: () => revision,
  readClipboardSync: async () => window.et.clipboard || '',
  writeClipboard: (str: string) => {
    revision++
    window.et.clipboard = str
  },
  showItemInFolder: (href: string) => runSync('showItemInFolder', href),
  ipcOnEvent,
  ipcOffEvent,
  getZoomFactor,
  setZoomFactor,
  openExternal: (url: string) => {
    window.open(url, '_blank')
  },
  runSync,
  runGlobalAsync
}

window.pre = pre
export const reqs = {
  path,
  fs: window.fs
}

window.reqs = reqs
export function webRequire<K extends keyof typeof reqs> (name: K) {
  return window.reqs[name]
}

webRequire.resolve = (name: string) => name

window.require = webRequire
