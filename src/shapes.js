// Har shape = Float32Array of [x, y, z, size]. size < 0 matlab "highlight" colour.
const TAU = Math.PI * 2
const R = Math.random
const gauss = () => (R() + R() + R() - 1.5) / 1.5

const build = (n, fn) => {
  const out = new Float32Array(n * 4)
  for (let i = 0; i < n; i++) out.set(fn(i, i / n), i * 4)
  return out
}

const onRing = (r, thick = 0.012, cx = 0, cy = 0) => {
  const a = R() * TAU
  const rr = r + gauss() * thick
  return [cx + Math.cos(a) * rr, cy + Math.sin(a) * rr, gauss() * thick * 2]
}

// Canvas par draw karo, phir filled pixels se random points uthao
function mask(draw, size = 480) {
  const c = document.createElement('canvas')
  c.width = c.height = size
  const g = c.getContext('2d', { willReadFrequently: true })
  g.translate(size / 2, size / 2)
  g.scale(size / 2, size / 2)
  g.lineCap = g.lineJoin = 'round'
  draw(g)
  const d = g.getImageData(0, 0, size, size).data
  const pts = []
  for (let i = 0; i < size * size; i++) if (d[i * 4 + 3] > 128) pts.push(i)
  return () => {
    const i = pts[(R() * pts.length) | 0] ?? 0
    return [
      (((i % size) + R()) / size) * 2 - 1,
      1 - ((Math.floor(i / size) + R()) / size) * 2,
      gauss() * 0.04,
    ]
  }
}

const textMask = (text, width, font) =>
  mask((g) => {
    g.font = `100px ${font}`
    g.textAlign = 'center'
    const m = g.measureText(text)
    const s = width / m.width
    g.scale(s, s)
    g.fillText(text, 0, (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
  }, 720)

export const dust = (n) =>
  build(n, () => [gauss() * 2.4, gauss() * 2.4, gauss(), 0.5 + R() * 0.7])

export const ring = (n) =>
  build(n, () => [...onRing(0.86, R() < 0.25 ? 0.09 : 0.016), 0.6 + R() * 0.7])

export const path = (n, pts) =>
  build(n, () => {
    const p = pts[(R() * pts.length) | 0]
    return [p[0] + gauss() * 0.02, p[1] + gauss() * 0.02, 0, 0.6 + R() * 0.7]
  })

export function name(n, text) {
  const pick = textMask(text, 1.28, '"Rozha One"')
  return build(n, (i, t) =>
    t < 0.7 ? [...pick(), -(0.6 + R() * 0.35)] : [...onRing(0.95, R() < 0.2 ? 0.05 : 0.01), 0.6 + R() * 0.6])
}

// Ek ring per year
export const orbits = (n, count) =>
  build(n, () => {
    const k = Math.min(count - 1, Math.floor(Math.sqrt(R()) * count))
    const r = 0.13 + (k / Math.max(1, count - 1)) * 0.87
    const [x, y, z] = onRing(r, 0.0035)
    const tilt = 0.9
    const last = k === count - 1
    return [x, y * Math.cos(tilt) + z, y * Math.sin(tilt), last ? -1 : 0.55 + R() * 0.35]
  })

// Story ring ke andar reply bubble, bubble mein dil
export function story(n) {
  const seg = mask((g) => {
    g.lineWidth = 0.055
    for (let i = 0; i < 3; i++) {
      g.beginPath()
      g.arc(0, 0, 0.93, (i / 3) * TAU + 0.06, ((i + 1) / 3) * TAU - 0.06)
      g.stroke()
    }
  })
  const heart = (g) => {
    g.beginPath()
    g.moveTo(0, 0.2)
    g.bezierCurveTo(-0.42, -0.06, -0.24, -0.36, 0, -0.17)
    g.bezierCurveTo(0.24, -0.36, 0.42, -0.06, 0, 0.2)
    g.fill()
  }
  const bubble = mask((g) => {
    g.beginPath()
    g.roundRect(-0.6, -0.44, 1.2, 0.78, 0.3)
    g.fill()
    g.beginPath()
    g.moveTo(-0.42, 0.2)
    g.lineTo(-0.5, 0.56)
    g.lineTo(-0.08, 0.3)
    g.fill()
    g.globalCompositeOperation = 'destination-out'
    g.scale(1.18, 1.18)
    heart(g)
  })
  const h = mask(heart)
  return build(n, (i, t) =>
    t < 0.3 ? [...seg(), 0.8] : t < 0.86 ? [...bubble(), 0.75] : [...h(), -0.75])
}

// Shaadi ki lights: ladiyan, door ke dhundhle log, aur ek jo focus mein hai
export const lights = (n) =>
  build(n, (i, t) => {
    if (t < 0.24) {
      const a = R() * TAU
      const r = 0.15 * Math.sqrt(R())
      return [Math.cos(a) * r, -0.12 + Math.sin(a) * r, 0.1, -(0.6 + R() * 0.6)]
    }
    if (t < 0.3) return [...onRing(0.24, 0.008, 0, -0.12), -0.6]
    if (t < 0.985) {
      const s = i % 8
      const span = 2.6
      const u = Math.round(R() * 46) / 46
      const x = -3.4 + u * span + (s % 4) * span * 0.5
      const sag = 0.34 + (s % 3) * 0.1
      const y = 1.25 - s * 0.075 - sag * 4 * u * (1 - u)
      return [x + gauss() * 0.014, y + gauss() * 0.014, -0.5 + (s % 4) * 0.2, 0.7 + R() * 0.6]
    }
    // bokeh
    const side = R() < 0.5 ? -1 : 1
    const far = Math.abs(gauss()) * (side > 0 ? 0.55 : 1.4)
    return [side * (0.4 + far), -0.2 + gauss() * 0.75, gauss() * 0.3, 7 + R() * 12]
  })

export function temple(n) {
  const tower = (g, x, w, top, base) => {
    g.beginPath()
    g.moveTo(x - w, base)
    g.bezierCurveTo(x - w, base - (base - top) * 0.55, x - w * 0.45, top + 0.1, x - w * 0.16, top)
    g.lineTo(x + w * 0.16, top)
    g.bezierCurveTo(x + w * 0.45, top + 0.1, x + w, base - (base - top) * 0.55, x + w, base)
    g.fill()
    g.beginPath()
    g.ellipse(x, top - 0.02, w * 0.3, 0.025, 0, 0, TAU)
    g.fill()
    g.beginPath()
    g.arc(x, top - 0.065, w * 0.13, 0, TAU)
    g.fill()
  }
  const body = mask((g) => {
    tower(g, -0.42, 0.17, -0.16, 0.36)
    tower(g, 0.42, 0.17, -0.16, 0.36)
    g.fillRect(-0.68, 0.34, 1.36, 0.05)
    g.fillRect(-0.62, 0.41, 1.24, 0.19)
    g.fillRect(-0.72, 0.62, 1.44, 0.035)
    g.fillRect(-0.8, 0.68, 1.6, 0.035)
    g.globalCompositeOperation = 'destination-out'
    g.lineWidth = 0.05
    g.beginPath()
    g.moveTo(-0.29, 0.34)
    g.bezierCurveTo(-0.29, -0.1, -0.13, -0.5, 0, -0.62)
    g.bezierCurveTo(0.13, -0.5, 0.29, -0.1, 0.29, 0.34)
    g.fill()
    g.globalCompositeOperation = 'source-over'
    tower(g, 0, 0.26, -0.58, 0.34)
    g.fillRect(-0.012, -0.86, 0.024, 0.24)
    g.globalCompositeOperation = 'destination-out'
    g.lineWidth = 0.014
    for (let y = -0.42; y < 0.34; y += 0.1) {
      g.beginPath()
      g.moveTo(-0.5, y)
      g.lineTo(0.5, y)
      g.stroke()
    }
    // darwaza
    g.beginPath()
    g.moveTo(-0.12, 0.61)
    g.lineTo(-0.12, 0.42)
    g.quadraticCurveTo(-0.11, 0.3, 0, 0.24)
    g.quadraticCurveTo(0.11, 0.3, 0.12, 0.42)
    g.lineTo(0.12, 0.61)
    g.fill()
    for (const x of [-0.48, -0.32, 0.32, 0.48]) g.fillRect(x - 0.035, 0.45, 0.07, 0.15)
    g.fillRect(-0.2, 0.6, 0.4, 0.4) // hum dono ke liye jagah
  })
  // jhanda + hum dono
  const accent = mask((g) => {
    g.beginPath()
    g.moveTo(0.012, -0.87)
    g.lineTo(0.27, -0.8)
    g.lineTo(0.012, -0.7)
    g.fill()
    for (const [x, h] of [[-0.08, 0.36], [0.08, 0.32]]) {
      g.beginPath()
      g.arc(x, 0.99 - h, 0.046, 0, TAU)
      g.fill()
      g.beginPath()
      g.roundRect(x - 0.055, 1.05 - h, 0.11, h - 0.09, 0.05)
      g.fill()
    }
  })
  return build(n, (i, t) =>
    t < 0.76 ? [...body(), 0.72] : t < 0.88 ? [...accent(), -0.72] : [...onRing(0.97, 0.008), 0.6])
}

export const two = (n) =>
  build(n, (i, t) => {
    const s = i % 2 ? 1 : -1
    const [x, y] = onRing(0.56, R() < 0.2 ? 0.05 : 0.014)
    if (t > 0.86) {
      // jahan dono circles milte hain
      let px, py
      do {
        px = gauss() * 0.3
        py = gauss() * 0.5
      } while (Math.hypot(px - 0.36, py) > 0.52 || Math.hypot(px + 0.36, py) > 0.52)
      return [px, py, 0, -0.8]
    }
    return [x + s * 0.36, y, s * x * 0.3, 0.6 + R() * 0.7]
  })

// Letter ke peeche halki pankhudiyan
export const petals = (n) =>
  build(n, (i, t) =>
    t < 0.016
      ? [gauss() * 3, gauss() * 2.6, gauss() * 0.6, 3 + R() * 5]
      : [...onRing(2.6 + R() * 0.5, 0.2), 0.5])

export function digits(n, text) {
  const pick = textMask(text, 1.5, '"Rozha One"')
  return build(n, (i, t) => {
    if (t < 0.7) return [...pick(), -(0.6 + R() * 0.35)]
    // ghadi ke 60 nishaan
    const k = (R() * 60) | 0
    const a = (k / 60) * TAU
    const r = 0.98 - R() * (k % 5 ? 0.04 : 0.12)
    return [Math.cos(a) * r + gauss() * 0.006, Math.sin(a) * r + gauss() * 0.006, 0, 0.7]
  })
}
