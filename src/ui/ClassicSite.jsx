import { SECTIONS } from '../data/sections'
import { profile } from '../data/profile'
import { CONTENT } from './Content'

// A conventional scrolling portfolio: used as the "classic" view and as the fallback
// when the device cannot run WebGL.
export default function ClassicSite({ has3D, onBack }) {
  return (
    <div className="classic">
      <header className="classic-nav">
        <span className="brand">
          <span className="brand-mark">▲</span> {profile.name}
        </span>
        <nav>
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`}>
              {s.title}
            </a>
          ))}
        </nav>
        {has3D && (
          <button className="btn small primary" onClick={onBack}>
            ▶ 3D ride
          </button>
        )}
      </header>
      <section className="classic-hero">
        <img src={profile.photo} alt={profile.name} />
        <div>
          <div className="welcome-kicker">{profile.location}</div>
          <h1>{profile.name}</h1>
          <p className="lead">
            {profile.role} · {profile.university}
          </p>
          {!has3D && (
            <p className="muted small">
              Your browser can't display the 3D ride, so here is the full portfolio as a regular page.
            </p>
          )}
        </div>
      </section>
      {SECTIONS.map((s, i) => {
        const Body = CONTENT[s.id]
        return (
          <section key={s.id} id={s.id} className="classic-section" style={{ '--c': s.color }}>
            <div className="panel-kicker">{String(i + 1).padStart(2, '0')}</div>
            <h2>{s.title}</h2>
            <Body />
          </section>
        )
      })}
      <footer className="classic-foot">© {new Date().getFullYear()} {profile.name}</footer>
    </div>
  )
}
