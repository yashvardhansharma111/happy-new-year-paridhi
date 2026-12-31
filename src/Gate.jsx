import { useRef, useState } from 'react'
import { gate } from './config'

// Kitna gol bana? null matlab circle poora nahi hua.
function judge(pts) {
  if (pts.length < 12) return null
  const cx = pts.reduce((s, p) => s + p[0], 0) / pts.length
  const cy = pts.reduce((s, p) => s + p[1], 0) / pts.length
  const rs = pts.map((p) => Math.hypot(p[0] - cx, p[1] - cy))
  const r = rs.reduce((a, b) => a + b) / rs.length
  let turn = 0
  for (let i = 1; i < pts.length; i++) {
    const d =
      Math.atan2(pts[i][1] - cy, pts[i][0] - cx) - Math.atan2(pts[i - 1][1] - cy, pts[i - 1][0] - cx)
    turn += Math.atan2(Math.sin(d), Math.cos(d))
  }
  if (r < 35 || Math.abs(turn) < 4.7) return null
  const dev = Math.sqrt(rs.reduce((s, x) => s + (x - r) ** 2, 0) / rs.length) / r
  return Math.round(Math.max(52, Math.min(99, 100 - dev * 160)))
}

export default function Gate({ onDrawn, onSkip }) {
  const [score, setScore] = useState(null)
  const [retry, setRetry] = useState(false)
  const [done, setDone] = useState(false)
  const line = useRef(null)
  const pts = useRef(null)

  const paint = () =>
    line.current.setAttribute('points', (pts.current ?? []).map((p) => p.join()).join(' '))

  const down = (e) => {
    if (done || e.target.closest('button')) return
    e.currentTarget.setPointerCapture(e.pointerId)
    pts.current = [[e.clientX, e.clientY]]
    setRetry(false)
    paint()
  }
  const move = (e) => {
    const list = pts.current
    if (!list) return
    const [x, y] = list[list.length - 1]
    if (Math.hypot(e.clientX - x, e.clientY - y) < 4) return
    list.push([e.clientX, e.clientY])
    paint()
  }
  const up = () => {
    const list = pts.current
    if (!list) return
    pts.current = null
    paint()
    const n = judge(list)
    if (n === null) return setRetry(true)
    setDone(true)
    setScore(n)
    onDrawn(list)
  }
  const cancel = () => {
    pts.current = null
    paint()
  }

  return (
    <div className="gate" onPointerDown={down} onPointerMove={move} onPointerUp={up} onPointerCancel={cancel}>
      <svg className="gate-line" aria-hidden="true">
        <polyline ref={line} />
      </svg>
      {!done && (
        <>
          <div className="gate-top">
            <h1>{gate.title}</h1>
            <p role="status">{retry ? gate.retry : gate.hint}</p>
          </div>
          <span className="gate-demo" aria-hidden="true" />
          <button
            className="quiet"
            onClick={() => {
              setDone(true)
              onSkip()
            }}
          >
            {gate.skip}
          </button>
        </>
      )}
      {score !== null && (
        <div className="gate-score" role="status">
          <strong>{gate.score(score)}</strong>
          <span>{gate.rest(score)}</span>
        </div>
      )}
    </div>
  )
}
