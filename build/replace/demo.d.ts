interface Window {
  worker: Worker
  store: typeof import('./web-store').default
  capitalizeFirstLetter(value: string): string
  getLang(lang?: string): Record<string, string> | undefined
  translate(key: string): string
  langMap?: Record<string, { lang: Record<string, string> }>
  et: {
    workerUrl?: string
    buildWsUrl(host: string, port: number, token: string, id: string, type?: string, extra?: string): string
    isDev: boolean, isWin: boolean, extIconPath: string, langs: unknown[], clipboard?: string
  }
  log: Console
  fs: object
  reqs: typeof import('./web-pre').reqs
  pre: typeof import('./web-pre').pre
  api: typeof import('./web-api').api
  require: typeof import('./web-pre').webRequire
  wsFetch(data: object): Promise<unknown>
}

declare module '*/demo/ws.js' {
  export const FakeWs: typeof WebSocket
}
declare module '*/demo/db.js' {
  export function dbAction(...args: unknown[]): unknown
}
declare module '*/demo/run-sync.js' {
  export const funcs1: Record<string, unknown>
  export const funcs2: Record<string, unknown>
}
declare module '*/demo/locales.js' {
  export const langMap: Record<string, unknown>
  export function loadLanguage(id: string): Promise<void>
}
declare module '*/demo/init-data' {
  const data: { config: { language: string } }
  export default data
}
declare module '*/demo/css.js' {
  export const css: string
}
declare module '*/demo/fs.js'
declare module '*/demo/runtime-constants.js' {
  export const home: string
}
declare module '*/electerm-react/components/electerm-remote/server-trust.jsx' {
  export const TrustedServers: React.ComponentType<{revision: number, hideIP: boolean}>
}
declare module '*/demo/remote-host.js' {
  export function hostPreferences(): { network: string, host: string, port: number, autoStart: boolean }
  export function demoHostRequest(action: string, data: unknown): unknown
}
declare module '*/electerm-react/common/dangerous-session-fields.js' {
  const deniedFields: readonly string[]
  export default deniedFields
}
declare module '@electerm/electerm-themes/dist/index.mjs' {
  const themes: unknown[]
  export default themes
}

interface DemoConfig {
  language?: string
  theme?: string
  [key: string]: unknown
}
interface DemoTerminalOptions {
  tabId?: string
  cps?: number
  enter?: boolean
  newline?: boolean
  mode?: 'display' | 'input'
}

declare module '*/electerm-react/store/store.js' {
  export class StateStore {
    config: DemoConfig
    activeTabId: string
    setConfig(patch: DemoConfig): void
    onError(error: unknown): void
    fetchItermThemes(): Promise<unknown>
    getItems(key: string): { id: string }[]
    getSidebarList(key: string): { id: string }[]
    remoteHost: { preferences: ReturnType<typeof import('../../src/client/demo/remote-host.js').hostPreferences> | null }
    addItem(item: object, key: string): void
    editItem(id: string, item: object, key: string): void
  }
}
declare module '*/electerm-react/common/constants' {
  export const settingMap: { terminalThemes: string }
}
declare module '*/electerm-react/common/theme-defaults' {
  export function defaultTheme(): { themeConfig: object, uiThemeConfig: object }
}
declare module '*/electerm-react/components/common/ref' {
  export const refs: Map<string, unknown>
}
declare module '*/web-components/terminal-echo.js' {
  export function echoToTerminalWith(deps: object, text: string, opts?: string | DemoTerminalOptions): boolean
  export function clearTerminalWith(deps: object, tabId?: string): boolean
  export function typeInTerminalWith(deps: object, text: string, opts?: number | DemoTerminalOptions): Promise<boolean>
  export function stopTypingWith(state: object): boolean
}
declare module '*/electerm-react/components/main/error-wrapper'
declare module '*/electerm-react/components/main/main.jsx'
declare module '*/file-select-dialog/entry'
declare module '*/web-components/iframe-control-bridge'
declare module '*/web-components/url-action-bridge'
