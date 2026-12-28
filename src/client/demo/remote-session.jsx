import { useEffect, useRef, useState } from 'react'
import { Button } from 'antd'
import { Terminal } from '@xterm/xterm'
import { FitAddon } from '@xterm/addon-fit'
import '@xterm/xterm/css/xterm.css'
import RemoteSessionShell from '../electerm-react/components/common/remote-session-shell'
import RemoteFloatControl from '../electerm-react/components/common/remote-float-control'
import { maskIPv4 } from '../electerm-react/common/is-ip.js'
import { getShellState, handleTerminalInput, promptFor } from './fake-shell.js'
import { registerDemoViewer } from './remote-host.js'
import './remote-session.styl'

const e = window.translate

function DemoDesktop () {
  const ref = useRef(null)
  useEffect(() => {
    const term = new Terminal({
      fontFamily: '"Maple Mono", monospace',
      fontSize: 14,
      theme: { background: '#141622', foreground: '#e4ebff', blue: '#80baff' }
    })
    const fit = new FitAddon()
    term.loadAddon(fit)
    term.open(ref.current)
    const observer = new window.ResizeObserver(() => fit.fit())
    observer.observe(ref.current)
    fit.fit()
    const shell = { sendToTerminal: text => term.write(text) }
    term.onData(data => handleTerminalInput(shell, data))
    term.write(promptFor(getShellState(shell)))
    handleTerminalInput(shell, term.cols >= 60 ? 'neofetch\r' : 'ls\r')
    term.focus()
    return () => {
      observer.disconnect()
      term.dispose()
    }
  }, [])

  return (
    <div className='demo-remote-desktop'>
      <div className='demo-remote-window'>
        <div className='demo-remote-title'>demo@electerm-demo — bash</div>
        <div className='demo-remote-terminal' ref={ref} />
      </div>
    </div>
  )
}

export default function DemoRemoteSession ({ tab, editTab, config, fullscreen, fullscreenIcon }) {
  const [connected, setConnected] = useState(true)
  const address = tab.host + ':' + tab.port

  useEffect(() => {
    editTab(tab.id, { status: connected ? 'success' : 'default' })
    if (connected) return registerDemoViewer(tab.id, address, () => setConnected(false))
  }, [connected, tab.id, address, editTab])

  return (
    <RemoteSessionShell
      fit
      controlLeft={<span>Electerm Remote · Demo · {config.hideIP ? maskIPv4(address) : address}</span>}
      controlRight={
        <>
          {connected && <Button size='small' type='text' onClick={() => setConnected(false)}>{e('disconnect')}</Button>}
          {fullscreenIcon()}
        </>
      }
      floatControl={<RemoteFloatControl isFullScreen={fullscreen} />}
    >
      {connected
        ? <DemoDesktop />
        : <div className='demo-remote-desktop'><Button type='primary' onClick={() => setConnected(true)}>{e('connect')}</Button></div>}
    </RemoteSessionShell>
  )
}
