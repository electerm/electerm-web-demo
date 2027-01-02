import ErrorBoundary from '../../src/client/electerm-react/components/main/error-wrapper'
import Main from '../../src/client/electerm-react/components/main/main.jsx'
import store from './web-store.ts'
import FileSelectDialogEntry from '../../src/client/file-select-dialog/entry'
import IframeControlBridge from '../../src/client/web-components/iframe-control-bridge'
import UrlActionBridge from '../../src/client/web-components/url-action-bridge'
// The lazy system menu shares its button and logo styles with the visible sidebar.
import '../../src/client/electerm-react/components/sys-menu/sys-menu.styl'

export default function MainEntry () {
  return (
    <ErrorBoundary>
      <Main store={store} />
      <FileSelectDialogEntry />
      <IframeControlBridge />
      <UrlActionBridge />
    </ErrorBoundary>
  )
}
