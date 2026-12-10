import { useMemo, useState } from 'react'
import {
  about, achievements, adventureQuote, education, experience, hobbies, photosFor, profile, projects, skillGroups,
} from '../data/profile'
import { FeaturePhoto, Gallery } from './Gallery'

const Tag = ({ children }) => <span className="tag">{children}</span>

export function About() {
  return (
    <div className="c-about">
      <div className="c-about-head">
        <img src={profile.photo} alt={profile.name} className="avatar" />
        <div>
          <h3>{profile.name}</h3>
          <p className="muted">{profile.role}</p>
          <p className="muted">
            {profile.university} · {profile.location}
          </p>
        </div>
      </div>
      {about.map((p, i) => (
        <p key={i} className="fade-in" style={{ '--d': `${i * 60}ms` }}>
          {p}
        </p>
      ))}
      <div className="tags">
        {profile.interests.map((t) => (
          <Tag key={t}>{t}</Tag>
        ))}
      </div>
      <Gallery items={photosFor('about')} layout="wide" />
    </div>
  )
}

export function Education() {
  return (
    <div>
      {education.map((e) => (
        <div key={e.school} className="card">
          <div className="card-kicker">{e.status}</div>
          <h3>{e.degree}</h3>
          <p>
            {e.school} — {e.place}
          </p>
          <p className="muted small">Areas of interest</p>
          <div className="tags">
            {e.focus.map((f) => (
              <Tag key={f}>{f}</Tag>
            ))}
          </div>
        </div>
      ))}
      <p className="muted">
        Alongside coursework, I'm drawn to mathematics, physics and the science behind intelligent systems.
      </p>
      <Gallery items={photosFor('education')} title="Campus life" />
    </div>
  )
}

export function Skills() {
  return (
    <div className="skill-grid">
      {skillGroups.map((g, i) => (
        <div key={g.title} className="card fade-in" style={{ '--d': `${i * 70}ms` }}>
          <h4>
            <span className="skill-icon">{g.icon}</span> {g.title}
          </h4>
          <div className="tags">
            {g.items.map((s) => (
              <Tag key={s}>{s}</Tag>
            ))}
          </div>
        </div>
      ))}
    </div>
  )
}

export function Projects() {
  const allTech = useMemo(() => ['All', ...new Set(projects.flatMap((p) => p.tech))], [])
  const [filter, setFilter] = useState('All')
  const shown = projects.filter((p) => filter === 'All' || p.tech.includes(filter))
  return (
    <div>
      <div className="chips" role="group" aria-label="Filter projects by technology">
        {allTech.map((t) => (
          <button key={t} className={`chip ${filter === t ? 'on' : ''}`} onClick={() => setFilter(t)}>
            {t}
          </button>
        ))}
      </div>
      {shown.map((p, i) => (
        <article key={p.title} className="card project fade-in" style={{ '--d': `${i * 80}ms` }}>
          {p.image && <FeaturePhoto src={p.image} title={p.title} caption={p.imageCaption} tags={p.tech} />}
          <div className="project-top">
            <h3>{p.title}</h3>
            <span className={`status ${p.status === 'In progress' ? 'live' : ''}`}>{p.status}</span>
          </div>
          <div className="card-kicker">{p.type}</div>
          <p>{p.description}</p>
          <div className="tags">
            {p.tech.map((t) => (
              <Tag key={t}>{t}</Tag>
            ))}
          </div>
          {p.github && (
            <a className="link" href={p.github} target="_blank" rel="noreferrer">
              View on GitHub →
            </a>
          )}
        </article>
      ))}
      {filter === 'All' && <Gallery items={photosFor('projects')} title="More builds & prototypes" />}
    </div>
  )
}

export function Experience() {
  return (
    <ol className="timeline">
      {experience.map((e, i) => (
        <li key={e.role} className="fade-in" style={{ '--d': `${i * 110}ms` }}>
          <span className="tl-dot" />
          <div className="tl-period">{e.period}</div>
          <h3>{e.role}</h3>
          <div className="muted">{e.org}</div>
          <p>{e.text}</p>
        </li>
      ))}
    </ol>
  )
}

function ExperienceWithPhotos() {
  return (
    <div>
      <Experience />
      <Gallery items={photosFor('experience')} title="Behind the builds" />
    </div>
  )
}

export function Achievements() {
  return (
    <div>
      {achievements.map((a) => (
        <div key={a.title} className="card trophy-card">
          <span className="trophy">🏆</span>
          <div>
            <h3>{a.title}</h3>
            <p>{a.detail}</p>
          </div>
        </div>
      ))}
      <p className="muted small">More milestones will be added here as they happen.</p>
    </div>
  )
}

export function Adventures() {
  return (
    <div>
      <div className="hobby-grid">
        {hobbies.map((h, i) => (
          <div key={h.title} className="card hobby fade-in" style={{ '--d': `${i * 70}ms` }}>
            <span className="hobby-icon">{h.icon}</span>
            <h4>{h.title}</h4>
            <p>{h.text}</p>
          </div>
        ))}
      </div>
      <blockquote className="quote">{adventureQuote}</blockquote>
      <Gallery items={photosFor('adventures')} title="Photography & travel" />
    </div>
  )
}

export function Contact() {
  const c = profile.contact
  const items = [
    c.email && { label: 'Email', value: c.email, href: `mailto:${c.email}` },
    c.github && { label: 'GitHub', value: c.github.replace(/^https?:\/\/(www\.)?/, ''), href: c.github },
    c.linkedin && { label: 'LinkedIn', value: c.linkedin.replace(/^https?:\/\/(www\.)?/, ''), href: c.linkedin },
    c.phone && { label: 'Phone', value: c.phone, href: `tel:${c.phone.replace(/\s/g, '')}` },
  ].filter(Boolean)
  return (
    <div>
      <p>
        Want to talk about AI, robotics, a project, or a good riding route? I'd be glad to hear from you.
      </p>
      <p className="muted">
        {profile.location}
      </p>
      {items.length > 0 ? (
        <ul className="contact-list">
          {items.map((it) => (
            <li key={it.label}>
              <span className="muted small">{it.label}</span>
              <a href={it.href} target="_blank" rel="noreferrer">
                {it.value}
              </a>
            </li>
          ))}
        </ul>
      ) : (
        <p className="muted small">Contact links are being added — check back soon.</p>
      )}
      {c.email && <ContactForm email={c.email} />}
      {profile.cvUrl && (
        <a className="btn primary" href={profile.cvUrl} download>
          Download CV
        </a>
      )}
    </div>
  )
}

function ContactForm({ email }) {
  const [name, setName] = useState('')
  const [msg, setMsg] = useState('')
  const send = (e) => {
    e.preventDefault()
    const subject = encodeURIComponent(`Hello from ${name || 'your portfolio'}`)
    const body = encodeURIComponent(msg)
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`
  }
  return (
    <form className="contact-form" onSubmit={send}>
      <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} />
      <textarea placeholder="Your message" rows={4} value={msg} onChange={(e) => setMsg(e.target.value)} required />
      <button className="btn primary" type="submit">
        Send message
      </button>
    </form>
  )
}

export const CONTENT = {
  about: About,
  education: Education,
  skills: Skills,
  projects: Projects,
  experience: ExperienceWithPhotos,
  achievements: Achievements,
  adventures: Adventures,
  contact: Contact,
}
