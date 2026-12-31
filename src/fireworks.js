// Naye saal wali aatishbaazi, ~8 second
export function fireworks(canvas, ms = 8000) {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
  const g = canvas.getContext('2d')
  const dpr = Math.min(devicePixelRatio || 1, 2)
  const W = (canvas.width = canvas.clientWidth * dpr)
  const H = (canvas.height = canvas.clientHeight * dpr)
  const colors = ['#ffb52e', '#ff3d7f', '#fff1d6', '#8fb4ff', '#ff7a59']
  const start = performance.now()
  let sparks = [], next = 0, last = start
  const boom = () => {
    const x = W * (0.12 + Math.random() * 0.76), y = H * (0.08 + Math.random() * 0.42)
    const c = colors[(Math.random() * colors.length) | 0]
    const v = Math.min(W, H) * (0.35 + Math.random() * 0.3)
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * Math.PI * 2, s = v * (i % 3 ? 1 : 0.55) * (0.92 + Math.random() * 0.16)
      sparks.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: 1, c })
    }
  }
  const tick = (now) => {
    const dt = Math.min(0.04, (now - last) / 1000)
    last = now
    if (now - start < ms && now > next) {
      boom()
      next = now + 260 + Math.random() * 420
    }
    g.clearRect(0, 0, W, H)
    g.lineWidth = 1.8 * dpr
    g.lineCap = 'round'
    sparks = sparks.filter((p) => (p.life -= dt * 0.62) > 0)
    for (const p of sparks) {
      const drag = Math.exp(-dt * 2.1)
      p.vx *= drag
      p.vy = p.vy * drag + H * 0.09 * dt
      p.x += p.vx * dt
      p.y += p.vy * dt
      g.globalAlpha = p.life
      g.strokeStyle = p.c
      g.beginPath()
      g.moveTo(p.x, p.y)
      g.lineTo(p.x - p.vx * 0.07, p.y - p.vy * 0.07)
      g.stroke()
    }
    if (sparks.length || now - start < ms) requestAnimationFrame(tick)
    else g.clearRect(0, 0, W, H)
  }
  requestAnimationFrame(tick)
}
