import { createRoot } from 'react-dom/client'
import Main from './web-main.tsx'

const rootElement = document.getElementById('container')
if (!rootElement) throw new Error('Missing demo container')
const root = createRoot(rootElement)

root.render(<Main />)
document.getElementById('content-loading')?.remove()
