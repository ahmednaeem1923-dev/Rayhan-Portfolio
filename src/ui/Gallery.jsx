import { useCallback, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'

// Photo grid with tags and captions; click a photo to open the full-screen viewer.
export function Gallery({ items, title, layout = 'grid' }) {
  const [open, setOpen] = useState(-1)
  if (!items?.length) return null
  return (
    <section className="gallery-block">
      {title && <h4 className="sub">{title}</h4>}
      <div className={`gallery ${layout} n${Math.min(items.length, 4)}`}>
        {items.map((ph, i) => (
          <figure key={ph.src} className="photo fade-in" style={{ '--d': `${i * 70}ms` }}>
            <button className="photo-btn" onClick={() => setOpen(i)} aria-label={`Open photo: ${ph.title}`}>
              <img src={ph.src} alt={ph.title} loading="lazy" />
              <span className="photo-tags">
                {ph.tags?.slice(0, 2).map((t) => (
                  <span key={t}>{t}</span>
                ))}
              </span>
              <span className="photo-zoom" aria-hidden="true">⤢</span>
            </button>
            <figcaption>
              <strong>{ph.title}</strong>
              <span>{ph.caption}</span>
            </figcaption>
          </figure>
        ))}
      </div>
      {open >= 0 && <Lightbox items={items} index={open} setIndex={setOpen} />}
    </section>
  )
}

// A single featured photo (e.g. a project image) that also opens the viewer.
export function FeaturePhoto({ src, title, caption, tags }) {
  const [open, setOpen] = useState(false)
  const item = { src, title, caption, tags }
  return (
    <>
      <figure className="feature-photo">
        <button className="photo-btn" onClick={() => setOpen(true)} aria-label={`Open photo: ${title}`}>
          <img src={src} alt={title} loading="lazy" />
          <span className="photo-zoom" aria-hidden="true">⤢</span>
        </button>
        {caption && <figcaption>{caption}</figcaption>}
      </figure>
      {open && <Lightbox items={[item]} index={0} setIndex={(i) => setOpen(i >= 0)} />}
    </>
  )
}

function Lightbox({ items, index, setIndex }) {
  const n = items.length
  const ph = items[index]
  const close = useCallback(() => setIndex(-1), [setIndex])
  const go = useCallback((d) => setIndex((index + d + n) % n), [index, n, setIndex])

  useEffect(() => {
    // capture phase so ESC closes only the viewer, not the panel behind it
    const onKey = (e) => {
      if (e.key === 'Escape') close()
      else if (e.key === 'ArrowRight' && n > 1) go(1)
      else if (e.key === 'ArrowLeft' && n > 1) go(-1)
      else return
      e.stopPropagation()
      e.preventDefault()
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [close, go, n])

  return createPortal(
    <div className="lightbox" role="dialog" aria-modal="true" aria-label={ph.title} onClick={close}>
      <figure onClick={(e) => e.stopPropagation()}>
        <img src={ph.src} alt={ph.title} />
        <figcaption>
          <div className="lb-tags">
            {ph.tags?.map((t) => (
              <span key={t}>{t}</span>
            ))}
          </div>
          <strong>{ph.title}</strong>
          {ph.caption && <span>{ph.caption}</span>}
          {n > 1 && (
            <span className="lb-count">
              {index + 1} / {n}
            </span>
          )}
        </figcaption>
      </figure>
      <button className="lb-close icon-btn" onClick={close} aria-label="Close photo">
        ✕
      </button>
      {n > 1 && (
        <>
          <button className="lb-nav prev" onClick={(e) => (e.stopPropagation(), go(-1))} aria-label="Previous photo">
            ‹
          </button>
          <button className="lb-nav next" onClick={(e) => (e.stopPropagation(), go(1))} aria-label="Next photo">
            ›
          </button>
        </>
      )}
    </div>,
    document.body,
  )
}
