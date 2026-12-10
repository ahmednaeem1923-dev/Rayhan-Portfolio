import { useEffect, useRef } from 'react'
import { SECTIONS, sectionById } from '../data/sections'
import { profile } from '../data/profile'
import { CONTENT } from './Content'
import { CHECKPOINTS, HALF, road } from '../world/track'
import { bike, input } from '../world/state'

// ── Section panel ─────────────────────────────────────────────
export function Panel({ id, onClose, onNav }) {
  const sec = sectionById[id]
  const Body = CONTENT[id]
  const ref = useRef()
  useEffect(() => {
    ref.current?.focus()
    ref.current?.scrollTo(0, 0)
  }, [id])
  const idx = SECTIONS.findIndex((s) => s.id === id)
  const prev = SECTIONS[(idx - 1 + SECTIONS.length) % SECTIONS.length]
  const next = SECTIONS[(idx + 1) % SECTIONS.length]
  return (
    <div className="panel-wrap" onClick={onClose}>
      <aside
        className="panel"
        role="dialog"
        aria-modal="true"
        aria-label={sec.title}
        tabIndex={-1}
        ref={ref}
        onClick={(e) => e.stopPropagation()}
        style={{ '--c': sec.color }}
      >
        <header className="panel-head">
          <div>
            <div className="panel-kicker">
              {String(idx + 1).padStart(2, '0')} · {sec.hint}
            </div>
            <h2>{sec.title}</h2>
          </div>
          <button className="icon-btn" onClick={onClose} aria-label="Close panel">
            ✕<span className="kbd-hint">ESC</span>
          </button>
        </header>
        <div className="panel-body" key={id}>
          <Body />
        </div>
        <footer className="panel-foot">
          <button className="ghost" onClick={() => onNav(prev.id)}>
            ← {prev.title}
          </button>
          <button className="ghost" onClick={() => onNav(next.id)}>
            {next.title} →
          </button>
        </footer>
      </aside>
    </div>
  )
}

// ── Welcome screen ───────────────────────────────────────────
export function Welcome({ ready, has3D, onStart, onOpen, onClassic }) {
  return (
    <div className={`welcome ${has3D ? '' : 'no3d'}`}>
      <div className="welcome-inner">
        <div className="welcome-kicker">
          <span className="pulse" /> {profile.location}
        </div>
        <h1>
          {profile.name.split(' ').slice(0, -1).join(' ')} <em>{profile.name.split(' ').slice(-1)}</em>
        </h1>
        <p className="lead">
          {profile.role} at {profile.university}. Interested in{' '}
          {profile.interests.slice(0, -1).join(', ')} and {profile.interests.at(-1)} — and in long rides
          through the hills.
        </p>
        <div className="welcome-actions">
          {has3D && (
            <button className="btn primary big" onClick={onStart} disabled={!ready}>
              {ready ? '▶  Start ride' : 'Loading the mountains…'}
            </button>
          )}
          <button className="btn" onClick={onClassic}>
            View classic portfolio
          </button>
        </div>
        {has3D && (
          <div className="controls-legend" aria-label="Controls">
            <span><kbd>W</kbd> throttle</span>
            <span><kbd>S</kbd> brake / reverse</span>
            <span><kbd>A</kbd><kbd>D</kbd> steer</span>
            <span><kbd>E</kbd> open</span>
            <span><kbd>Esc</kbd> close</span>
            <span className="touch-only">On phones, use the on-screen buttons</span>
          </div>
        )}
      </div>
      <nav className="welcome-nav" aria-label="Portfolio sections">
        <div className="nav-label">Jump straight to</div>
        <div className="nav-grid">
          {SECTIONS.map((s, i) => (
            <button key={s.id} onClick={() => onOpen(s.id)} style={{ '--c': s.color }}>
              <span className="num">{String(i + 1).padStart(2, '0')}</span>
              {s.title}
            </button>
          ))}
        </div>
      </nav>
    </div>
  )
}

// ── Riding HUD ───────────────────────────────────────────────
export function HUD({ near, speed, onOpen, onExit, menuOpen, setMenuOpen }) {
  const nearSec = near && sectionById[near]
  return (
    <div className="hud">
      <div className="hud-top">
        <button className="brand" onClick={onExit} title="Back to start">
          <span className="brand-mark">▲</span> {profile.firstName}
        </button>
        <div className="hud-actions">
          <button className="btn small" onClick={() => onOpen('contact')}>
            Contact
          </button>
          <div className="menu">
            <button className="btn small" onClick={() => setMenuOpen(!menuOpen)} aria-expanded={menuOpen}>
              ☰ Sections
            </button>
            {menuOpen && (
              <div className="menu-list">
                {SECTIONS.map((s) => (
                  <button key={s.id} onClick={() => onOpen(s.id)} style={{ '--c': s.color }}>
                    <span className="cp-dot" /> {s.title}
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {nearSec && (
        <div className="prompt" style={{ '--c': nearSec.color }}>
          <div className="prompt-title">{nearSec.title}</div>
          <button className="prompt-btn" onClick={() => onOpen(near)}>
            <kbd>E</kbd> OPEN
          </button>
        </div>
      )}

      <div className="speedo">
        <div className="speed-num">{speed}</div>
        <div className="speed-unit">km/h</div>
      </div>
      <MiniMap />
      <div className="hint-strip">
        <kbd>W</kbd><kbd>A</kbd><kbd>S</kbd><kbd>D</kbd> ride · stop at a glowing marker and press <kbd>E</kbd>
      </div>
    </div>
  )
}

// ── Mini-map ─────────────────────────────────────────────────
const MAP = 150
const scale = (MAP / 2 - 8) / 125
const mx = (x) => MAP / 2 + x * scale
const mz = (z) => MAP / 2 + z * scale
const roadPath =
  road.filter((_, i) => i % 6 === 0).map((p, i) => `${i ? 'L' : 'M'}${mx(p.x).toFixed(1)} ${mz(p.z).toFixed(1)}`).join(' ') + 'Z'

function MiniMap() {
  const dot = useRef()
  useEffect(() => {
    let raf
    const tick = () => {
      if (dot.current) {
        const deg = (-bike.heading * 180) / Math.PI + 180
        dot.current.setAttribute('transform', `translate(${mx(bike.x)} ${mz(bike.z)}) rotate(${deg})`)
      }
      raf = requestAnimationFrame(tick)
    }
    tick()
    return () => cancelAnimationFrame(raf)
  }, [])
  return (
    <svg className="minimap" viewBox={`0 0 ${MAP} ${MAP}`} aria-hidden="true">
      <circle cx={MAP / 2} cy={MAP / 2} r={MAP / 2 - 2} className="mm-bg" />
      <path d={roadPath} className="mm-road" />
      {CHECKPOINTS.map((c) => (
        <circle key={c.id} cx={mx(c.x)} cy={mz(c.z)} r="4" fill={c.color} stroke="#0d1210" strokeWidth="1.5" />
      ))}
      <g ref={dot}>
        <path d="M0 -6 L4.5 5 L0 2.5 L-4.5 5 Z" fill="#fff" stroke="#0d1210" strokeWidth="1" />
      </g>
    </svg>
  )
}
void HALF

// ── Touch controls ───────────────────────────────────────────
function HoldButton({ k, label, className }) {
  const set = (v) => (e) => {
    e.preventDefault()
    input[k] = v
    if (v) e.currentTarget.setPointerCapture?.(e.pointerId)
  }
  return (
    <button
      className={`touch-btn ${className || ''}`}
      onPointerDown={set(true)}
      onPointerUp={set(false)}
      onPointerCancel={set(false)}
      onLostPointerCapture={() => (input[k] = false)}
      onContextMenu={(e) => e.preventDefault()}
      aria-label={k}
    >
      {label}
    </button>
  )
}

export function TouchControls({ near, onOpen }) {
  return (
    <div className="touch-controls">
      <div className="tc-left">
        <HoldButton k="left" label="◀" />
        <HoldButton k="right" label="▶" />
      </div>
      <div className="tc-right">
        {near && (
          <button className="touch-btn interact" onClick={() => onOpen(near)}>
            E
          </button>
        )}
        <HoldButton k="back" label="■" className="brake" />
        <HoldButton k="forward" label="▲" className="gas" />
      </div>
    </div>
  )
}

// ── Loading screen ───────────────────────────────────────────
export function Loader({ done }) {
  return (
    <div className={`loader ${done ? 'gone' : ''}`} aria-hidden={done}>
      <div className="loader-ridge" />
      <div className="loader-name">{profile.firstName.toUpperCase()}</div>
      <div className="loader-bar">
        <span />
      </div>
      <div className="loader-text">Building the mountain road…</div>
    </div>
  )
}
