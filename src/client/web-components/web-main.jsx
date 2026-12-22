import ErrorBoundary from '../electerm-react/components/main/error-wrapper'
import Main from '../electerm-react/components/main/main.jsx'
import store from './web-store'
import FileSelectDialogEntry from '../file-select-dialog/entry'
import IframeControlBridge from './iframe-control-bridge'
import UrlActionBridge from './url-action-bridge'
// The lazy system menu shares its button and logo styles with the visible sidebar.
import '../electerm-react/components/sys-menu/sys-menu.styl'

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
