/**
 * central state store powered by manate - https://github.com/tylerlong/manate
 */

import { manage } from '@electerm/manate'
import { langMap, loadLanguage } from '../../src/client/demo/locales.js'
import { hostPreferences } from '../../src/client/demo/remote-host.js'
import { StateStore } from '../../src/client/electerm-react/store/store.js'
import { settingMap } from '../../src/client/electerm-react/common/constants'
import { defaultTheme } from '../../src/client/electerm-react/common/theme-defaults'
import { refs } from '../../src/client/electerm-react/components/common/ref'
import {
  echoToTerminalWith,
  clearTerminalWith,
  typeInTerminalWith,
  stopTypingWith
} from '../../src/client/web-components/terminal-echo.js'

// Id under which setThemeConfig() parks an ad-hoc palette so the rest of the
// app (which keys off store.config.theme) treats it like any built-in theme.
const CUSTOM_THEME_ID = 'custom'
let themesReady: Promise<unknown> | undefined

class Store extends StateStore {
  height = window.innerHeight
  requestedLanguage = ''

  // Keep the active dictionary usable while the next one is in flight.
  // A later selection (including switching back to English) wins.
  setConfig ({ language, ...patch }: DemoConfig): Promise<void> | undefined {
    const store = window.store
    const pending = []
    if (language) {
      store.requestedLanguage = language
      if (langMap[language]) {
        patch.language = language
      } else {
        pending.push(loadLanguage(language).then(() => {
          if (store.requestedLanguage === language && langMap[language]) {
            super.setConfig({ language })
          }
        }))
      }
    }
    if (patch.theme?.startsWith('iterm#')) pending.push(store.fetchItermThemes())
    super.setConfig(patch)
    // URL actions and the iframe bridge can wait for a complete update.
    if (pending.length) {
      const ready = Promise.all(pending).then(() => undefined)
      ready.catch(store.onError)
      return ready
    }
    return undefined
  }

  fetchItermThemes () {
    if (!themesReady) {
      themesReady = super.fetchItermThemes().catch(err => {
        themesReady = undefined
        throw err
      })
    }
    return themesReady
  }

  // Apply an arbitrary terminal + UI color palette. The given configs are
  // merged onto the built-in default theme (so partial configs still render),
  // then registered as a first-class theme entry and made active. This drives
  // the live terminal colors and UI theme exactly like picking a built-in
  // theme does, because getThemeConfig()/getUiThemeConfig() resolve the active
  // id against the same theme list. Exposed for the iframe control bridge.
  setThemeConfig (themeConfig: object = {}, uiThemeConfig: object = {}) {
    const store = window.store
    const base = defaultTheme()
    const merged = {
      id: CUSTOM_THEME_ID,
      name: 'Custom',
      themeConfig: Object.assign({}, base.themeConfig, themeConfig),
      uiThemeConfig: Object.assign({}, base.uiThemeConfig, uiThemeConfig)
    }
    const exists = store
      .getItems(settingMap.terminalThemes)
      .some(t => t.id === CUSTOM_THEME_ID)
    if (exists) {
      store.editItem(CUSTOM_THEME_ID, merged, settingMap.terminalThemes)
    } else {
      store.addItem(merged, settingMap.terminalThemes)
    }
    store.setConfig({ theme: CUSTOM_THEME_ID })
    return merged
  }

  // Return the currently active theme object ({ id, name, themeConfig,
  // uiThemeConfig }). Exposed for the iframe control bridge.
  getTheme () {
    const store = window.store
    const all = store.getSidebarList(settingMap.terminalThemes)
    return all.find(t => t.id === store.config.theme) ||
      { id: store.config.theme }
  }

  // Write text straight to the active terminal display (no execution).
  // echoToTerminal('hello') or echoToTerminal('hello', { tabId })
  // Logic lives in terminal-echo.js so node --test can cover it.
  getTerm (tabId?: string) {
    const tid = tabId || window.store?.activeTabId
    return (tid && refs.get('term-' + tid)) || null
  }

  echoToTerminal (text = '', opts?: string | DemoTerminalOptions) {
    return echoToTerminalWith(
      { refsObj: refs, activeTabId: window.store?.activeTabId },
      text,
      opts
    )
  }

  clearTerminal (tabId?: string) {
    return clearTerminalWith(
      { refsObj: refs, activeTabId: window.store?.activeTabId },
      tabId
    )
  }

  // Hacker-terminal typing effect in the current terminal.
  // typeInTerminal('whoami', { cps: 60, enter: true })
  //   cps: chars per second (default 120)
  //   enter: send Enter at the end so the fake shell executes it (default false)
  //   newline: append newline to display output (display mode only, default false)
  //   mode: 'display' writes to screen only, 'input' types into shell input
  //   tabId: target tab, defaults to active tab
  // A new call cancels a previous in-flight typing.
  // Logic lives in terminal-echo.js so node --test can cover it.
  async typeInTerminal (text = '', opts?: number | DemoTerminalOptions) {
    return typeInTerminalWith(
      { refsObj: refs, activeTabId: window.store?.activeTabId, state: this },
      text,
      opts
    )
  }

  stopTyping () {
    return stopTypingWith(this)
  }
}

const store = manage(new Store())
store.remoteHost.preferences = hostPreferences()

window.store = store
export default store
