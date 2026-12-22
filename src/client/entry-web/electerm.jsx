import { createRoot } from 'react-dom/client'
import Main from '../web-components/web-main'

const rootElement = document.getElementById('container')
const root = createRoot(rootElement)

root.render(<Main />)
document.getElementById('content-loading')?.remove()
