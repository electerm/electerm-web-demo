import { lazy, Suspense, useEffect, useState } from 'react'
import LazyBoundary from '../electerm-react/components/common/lazy-boundary'

const FileSelectDialog = lazy(() => import('./file-select-dialog'))

export default function FileSelectDialogEntry () {
  const [opts, setOpts] = useState(null)
  useEffect(() => {
    function onMessage ({ data }) {
      if (data?.type === 'openDialog') setOpts(data.data)
      if (data?.type === 'closeDialog' || data?.type === 'handleDialog') setOpts(null)
    }
    window.addEventListener('message', onMessage)
    return () => window.removeEventListener('message', onMessage)
  }, [])
  if (!opts) return null
  return (
    <LazyBoundary onError={() => window.postMessage({ type: 'closeDialog' }, '*')}>
      <Suspense fallback={null}>
        <FileSelectDialog opts={opts} />
      </Suspense>
    </LazyBoundary>
  )
}
