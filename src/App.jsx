import { Suspense, lazy, useCallback, useEffect, useState } from 'react'
import { HUD, Loader, Panel, TouchControls, Welcome } from './ui/Overlays'
import ClassicSite from './ui/ClassicSite'
import { input, resetBike } from './world/state'

const World = lazy(() => import('./world/World'))

function webglAvailable() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGL2RenderingContext && c.getContext('webgl2')) || !!c.getContext('webgl')
  } catch {
    return false
  }
}

const KEYMAP = {
  KeyW: 'forward', ArrowUp: 'forward',
  KeyS: 'back', ArrowDown: 'back',
  KeyA: 'left', ArrowLeft: 'left',
  KeyD: 'right', ArrowRight: 'right',
}

export default function App() {
  const [has3D] = useState(webglAvailable)
  const [mode, setMode] = useState(has3D ? 'welcome' : 'classic') // welcome | ride | classic
  const [ready, setReady] = useState(false)
  const [section, setSection] = useState(null)
  const [near, setNear] = useState(null)
  const [speed, setSpeed] = useState(0)
  const [menuOpen, setMenuOpen] = useState(false)
  const [touch] = useState(() => window.matchMedia?.('(pointer: coarse)').matches)

  const open = useCallback((id) => {
    setSection(id)
    setMenuOpen(false)
  }, [])
  const close = useCallback(() => setSection(null), [])

  useEffect(() => {
    const down = (e) => {
      if (e.target.closest?.('input, textarea')) return
      if (e.code === 'Escape') {
        if (section) close()
        else setMenuOpen(false)
        return
      }
      if (mode !== 'ride') return
      if (e.code === 'KeyE' && near && !section) {
        open(near)
        return
      }
      const k = KEYMAP[e.code]
      if (k && !section) {
        input[k] = true
        e.preventDefault()
      }
    }
    const up = (e) => {
      const k = KEYMAP[e.code]
      if (k) input[k] = false
    }
    const blur = () => Object.keys(input).forEach((k) => (input[k] = false))
    window.addEventListener('keydown', down)
    window.addEventListener('keyup', up)
    window.addEventListener('blur', blur)
    return () => {
      window.removeEventListener('keydown', down)
      window.removeEventListener('keyup', up)
      window.removeEventListener('blur', blur)
    }
  }, [mode, near, section, open, close])

  useEffect(() => {
    if (section) Object.keys(input).forEach((k) => (input[k] = false))
  }, [section])

  const start = () => {
    setSection(null)
    setMode('ride')
  }
  const exit = () => {
    setSection(null)
    resetBike()
    setMode('welcome')
  }

  if (mode === 'classic') {
    return <ClassicSite has3D={has3D} onBack={() => { setReady(false); setMode('welcome') }} />
  }

  return (
    <div className="app">
      <Suspense fallback={null}>
        <World
          mode={mode}
          paused={!!section}
          near={near}
          onNear={setNear}
          onSpeed={setSpeed}
          onReady={() => setReady(true)}
        />
      </Suspense>
      <Loader done={ready} />
      {mode === 'welcome' && (
        <Welcome ready={ready} has3D={has3D} onStart={start} onOpen={open} onClassic={() => setMode('classic')} />
      )}
      {mode === 'ride' && (
        <>
          <HUD near={near} speed={speed} onOpen={open} onExit={exit} menuOpen={menuOpen} setMenuOpen={setMenuOpen} />
          {touch && !section && <TouchControls near={near} onOpen={open} />}
        </>
      )}
      {section && <Panel id={section} onClose={close} onNav={open} />}
    </div>
  )
}
