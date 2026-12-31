import { useEffect, useRef, useState } from 'react'
import * as cfg from './config'
import { createEngine } from './engine'
import { fireworks } from './fireworks'
import Gate from './Gate'

const clamp = (v) => Math.max(0, Math.min(1, v))
const wait = (ms) => new Promise((r) => setTimeout(r, ms))

const Words = ({ text }) => {
  const words = text.split(' ')
  return words.map((w, i) => (
    <span key={i} className="w" style={{ '--i': i / words.length }}>
      {w}{' '}
    </span>
  ))
}

function Chapter({ id, side, beats, children }) {
  return (
    <section
      data-chapter
      className={`chapter ${id} ${side}`}
      style={{ height: `${beats.length * 135 + 40}svh` }}
    >
      <div className="stage">
        {beats.map((b, i) => (
          <div className={b.huge ? 'beat huge' : 'beat'} data-beat key={i}>
            <h2><Words text={b.big} /></h2>
            {b.small && <p><Words text={b.small} /></p>}
            {i === beats.length - 1 && children}
          </div>
        ))}
      </div>
    </section>
  )
}

function Countdown() {
  const target = new Date(cfg.newYear, 0, 1).getTime()
  const [left, setLeft] = useState(target - Date.now())
  useEffect(() => {
    const t = setInterval(() => setLeft(target - Date.now()), 1000)
    return () => clearInterval(t)
  }, [target])
  if (left <= 0) return null
  const s = Math.floor(left / 1000)
  const hms = [Math.floor(s / 3600), Math.floor(s / 60) % 60, s % 60]
  return (
    <p className="count">
      {cfg.year.left} <b>{hms.map((n) => String(n).padStart(2, '0')).join(':')}</b>
    </p>
  )
}

// Ruk jaane par dikhta hai, scroll karte hi chhup jata hai
function ScrollHint({ blocked }) {
  const [show, setShow] = useState(false)
  useEffect(() => {
    let t
    const arm = () => {
      setShow(false)
      clearTimeout(t)
      t = setTimeout(() => {
        const atEnd = scrollY + innerHeight > document.documentElement.scrollHeight - innerHeight * 0.8
        const r = document.querySelector('.year').getBoundingClientRect()
        const atButton = blocked && r.top < innerHeight * 0.5 && r.bottom > innerHeight * 0.5
        setShow(!atEnd && !atButton)
      }, 1100)
    }
    arm()
    addEventListener('scroll', arm, { passive: true })
    return () => {
      clearTimeout(t)
      removeEventListener('scroll', arm)
    }
  }, [blocked])
  return (
    <div className={`hint ${show ? 'show' : ''}`} aria-hidden="true">
      {cfg.scrollHint}
      <svg viewBox="0 0 24 24"><path d="M12 4v15M5 12l7 7 7-7" /></svg>
    </div>
  )
}

const HOLD_MS = 1500
function HoldButton({ onDone }) {
  const ref = useRef(null)
  const raf = useRef(0)
  const fired = useRef(false)
  const fire = () => {
    if (fired.current) return
    fired.current = true
    cancelAnimationFrame(raf.current)
    onDone()
  }
  const run = (dir) => {
    cancelAnimationFrame(raf.current)
    let last = performance.now()
    const step = (now) => {
      const el = ref.current
      if (!el || fired.current) return
      const p = clamp(Number(el.dataset.p || 0) + (dir * (now - last)) / HOLD_MS)
      last = now
      el.dataset.p = p
      el.style.setProperty('--p', p)
      if (p >= 1) return fire()
      if (p > 0 || dir > 0) raf.current = requestAnimationFrame(step)
    }
    raf.current = requestAnimationFrame(step)
  }
  useEffect(() => () => cancelAnimationFrame(raf.current), [])
  return (
    <button
      ref={ref}
      className="hold"
      onPointerDown={() => run(1)}
      onPointerUp={() => run(-1)}
      onPointerLeave={() => run(-1)}
      onPointerCancel={() => run(-1)}
      onContextMenu={(e) => e.preventDefault()}
      onClick={(e) => e.detail === 0 && fire()} // keyboard / screen reader
    >
      <span>{cfg.year.hold}</span>
    </button>
  )
}

export default function App() {
  const canvas = useRef(null)
  const sky = useRef(null)
  const main = useRef(null)
  const audio = useRef(null)
  const engine = useRef(null)
  const [open, setOpen] = useState(false)
  const [gone, setGone] = useState(false)
  const [playing, setPlaying] = useState(false)
  const [crossed, setCrossed] = useState(false)
  const [wished, setWished] = useState(false)

  // Engine + scroll choreography
  useEffect(() => {
    let dead = false
    let ro
    history.scrollRestoration = 'manual'
    scrollTo(0, 0)
    const fonts = Promise.all([
      document.fonts.load('100px "Rozha One"', cfg.herNameHindi),
      document.fonts.load('100px "Rozha One"', '2026'),
    ])
    // slow network par bhi 4s se zyada mat ruko
    Promise.race([fonts, wait(4000)]).catch(() => {}).then(() => {
      if (dead) return
      let secs = []
      let vh = 1
      const measure = () => {
        vh = innerHeight
        secs = [...main.current.querySelectorAll('[data-chapter]')].map((el) => ({
          top: el.offsetTop,
          h: el.offsetHeight,
          beats: [...el.querySelectorAll('[data-beat]')],
        }))
      }
      measure()
      ro = new ResizeObserver(measure)
      ro.observe(main.current)

      engine.current = createEngine(canvas.current, (state) => {
        if (!state.live) return
        const y = scrollY
        let s = 1
        secs.forEach(({ top, h, beats }, k) => {
          if (k > 0) s += clamp((y - top + vh) / vh)
          if (y < top - vh || y > top + h) return
          const t = ((y - top) / Math.max(1, h - vh)) * beats.length
          beats.forEach((el, i) => {
            const lastOne = i === beats.length - 1
            const inn = i === 0 ? clamp((y - top + vh * 0.35) / (vh * 0.35)) : clamp((t - i) / 0.32)
            const out = lastOne ? clamp((y - (top + h - vh)) / (vh * 0.4)) : clamp((t - i - 0.8) / 0.2)
            const key = `${inn.toFixed(3)}|${out.toFixed(3)}`
            if (el.dataset.k === key) return
            el.dataset.k = key
            el.style.setProperty('--in', inn)
            el.style.setProperty('--out', out)
            el.style.visibility = inn > 0 && out < 1 ? 'visible' : 'hidden'
          })
        })
        state.target = s
      })
    })
    return () => {
      dead = true
      ro?.disconnect()
      engine.current?.destroy()
      engine.current = null
    }
  }, [])

  // Shukriya ki lines aur letter, ek-ek karke
  useEffect(() => {
    const io = new IntersectionObserver(
      (es) => es.forEach((e) => e.isIntersecting && e.target.classList.add('seen')),
      { rootMargin: '0px 0px -18% 0px' },
    )
    main.current.querySelectorAll('.rise').forEach((el) => io.observe(el))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    document.documentElement.classList.toggle('locked', !open)
  }, [open])

  const startMusic = () => {
    audio.current.volume = 0.55
    audio.current.play().catch(() => {}) // block hua to button se chala legi
  }

  const enter = async (first, pause) => {
    startMusic()
    await first
    await wait(pause)
    setGone(true)
    await engine.current.ringToName()
    setOpen(true)
  }

  const cross = async () => {
    setCrossed(true)
    navigator.vibrate?.([40, 60, 120])
    document.documentElement.classList.add('locked')
    // wish hamesha chapter ke start se dikhe
    scrollTo(0, document.querySelector('.year').offsetTop)
    fireworks(sky.current)
    await engine.current?.newYear()
    await wait(1200) // pehle wish padhne do
    document.documentElement.classList.remove('locked')
    setWished(true)
  }

  const c = cfg.chapters
  return (
    <>
      <canvas ref={canvas} className="particles" aria-hidden="true" />
      <canvas ref={sky} className="sky" aria-hidden="true" />
      <audio
        ref={audio}
        src={cfg.music}
        loop
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
      />

      {!gone && (
        <Gate
          onDrawn={(pts) => enter(engine.current?.drawToRing(pts), 2200)}
          onSkip={() => enter(engine.current?.dustToRing(), 300)}
        />
      )}

      <button
        className={`music ${playing ? 'on' : ''}`}
        hidden={!gone}
        aria-label={playing ? 'Music band karo' : 'Music chalao'}
        onClick={() => (playing ? audio.current.pause() : startMusic())}
      >
        <i /><i /><i />
      </button>

      {open && (!crossed || wished) && <ScrollHint blocked={!crossed} />}

      <main ref={main} className={open ? 'open' : ''} inert={!open}>
        <Chapter id="name" side="center" beats={c.name} />
        <Chapter id="birth" side="left" beats={c.birth} />
        <Chapter id="story" side="right" beats={c.story} />
        <Chapter id="indore" side="left" beats={c.indore} />
        <Chapter id="ujjain" side="right" beats={c.ujjain} />
        <Chapter id="two" side="left" beats={c.two} />

        <section data-chapter className="letter">
          <h2 className="rise">{cfg.thanks.title}</h2>
          <ul>
            {cfg.thanks.lines.map((l) => <li className="rise" key={l}>{l}</li>)}
          </ul>
          <figure className="rise">
            <div className="frame"><span>{cfg.photo.frame}</span></div>
            <figcaption>{cfg.photo.text}</figcaption>
          </figure>
          <div className="note">
            {cfg.letter.map((l) => <p className="rise" key={l}>{l}</p>)}
          </div>
        </section>

        <section data-chapter className="chapter year center" style={{ height: crossed ? `${100 + 135 * (1 + cfg.year.next.length)}svh` : '200svh' }}>
          <div className="stage">
            <div className="beat" data-beat>
              {crossed ? (
                <div className="after" role="status">
                  <h2>{cfg.year.wish}</h2>
                  <p>{cfg.year.after}</p>
                </div>
              ) : (
                <>
                  <h2><Words text={cfg.year.before} /></h2>
                  <p><Words text={cfg.year.ask} /></p>
                  <HoldButton onDone={cross} />
                  <Countdown />
                </>
              )}
            </div>
            {crossed && cfg.year.next.map((b) => (
              <div className="beat" data-beat key={b.big}>
                <h2><Words text={b.big} /></h2>
                {b.small && <p><Words text={b.small} /></p>}
              </div>
            ))}
          </div>
        </section>

        <Chapter id="finale" side="center" beats={cfg.finale}>
          <button className="quiet" onClick={() => scrollTo({ top: 0, behavior: 'smooth' })}>
            {cfg.replay}
          </button>
        </Chapter>
      </main>
    </>
  )
}
