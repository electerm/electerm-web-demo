import { lazy, Suspense, useEffect } from 'react'
import { auto } from 'manate/react'
import LazyBoundary from '../electerm-react/components/common/lazy-boundary'
import { modals, settingMap } from '../electerm-react/common/constants'

function deferred (load) {
  const View = lazy(load)
  return function DeferredView (props) {
    return (
      <LazyBoundary>
        <Suspense fallback={null}>
          <View {...props} />
        </Suspense>
      </LazyBoundary>
    )
  }
}

const Settings = deferred(() => import('../electerm-react/components/setting-panel/setting-modal'))
const Triggers = deferred(() => import('../electerm-react/components/triggers/trigger-session-modal'))

export const SettingModal = auto(function SettingModal ({ store }) {
  const open = store.showModal === modals.setting
  const tab = store.settingTab
  useEffect(() => {
    if (open && (tab === settingMap.terminalThemes || tab === settingMap.setting)) {
      store.fetchItermThemes().catch(store.onError)
    }
  }, [open, tab, store])
  return open ? <Settings store={store} /> : null
})

export const TriggerSessionModal = auto(function TriggerSessionModal ({ store }) {
  return store.triggerSessionOpen ? <Triggers store={store} /> : null
})

const Bookmarks = deferred(() => import('../electerm-react/components/sidebar/sidebar-panel'))
const SidePanel = deferred(() => import('../electerm-react/components/side-panel-r/side-panel-r'))

export const SidebarPanel = auto(function SidebarPanel (props) {
  return window.store.openedSideBar ? <Bookmarks {...props} /> : null
})

export function RightPanel (props) {
  return props.rightPanelVisible ? <SidePanel {...props} /> : null
}

export const AddBtnMenu = deferred(() => import('../electerm-react/components/tabs/add-btn-menu'))
export const SystemMenu = deferred(() => import('../electerm-react/components/sys-menu/sys-menu'))
export const SessionMenuSettings = deferred(() => import('../electerm-react/components/session/session-menu-settings'))
export const DropFileModal = deferred(() => import('../electerm-react/components/terminal/drop-file-modal'))
export const SerialControl = deferred(() => import('../electerm-react/components/session/serial-control'))
export const TerminalInteractiveUI = deferred(() => import('../electerm-react/components/terminal/terminal-interactive-ui'))
export const Table = deferred(() => import('antd/es/table'))

const EmptyTab = deferred(() => import('../electerm-react/components/tabs/no-session'))
export const NoSession = auto(function NoSession (props) {
  // Tabs are briefly empty while the initial demo bookmark is loading.
  return window.store.configLoaded ? <EmptyTab {...props} /> : null
})

export const FileItem = deferred(() => import('./sftp-views').then(m => ({ default: m.FileItem })))
export const AddressBar = deferred(() => import('./sftp-views').then(m => ({ default: m.AddressBar })))
