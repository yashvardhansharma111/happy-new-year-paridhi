// Poori site ka ek hi WebGL particle system. Scroll sirf ye batata hai ki
// particles is waqt kaunsi do shapes ke beech mein hain.
import * as S from './shapes'
import { age, herNameHindi, oldYear, newYear } from './config'

// bg, particle a, particle b, highlight, glow (additive), desktop layout [x, y, scale]
const L = [0.31, 0.5, 1], Rt = [0.69, 0.5, 1], C = [0.5, 0.39, 0.82]
export const SCENES = [
  { bg: '#1c0612', a: '#ffb52e', b: '#ff3d7f', hi: '#fff1d6', glow: 0.7, at: [0.5, 0.5, 0.9] },
  { bg: '#1c0612', a: '#ffb52e', b: '#ff3d7f', hi: '#fff1d6', glow: 0.5, at: C },
  { bg: '#03343a', a: '#ffd27a', b: '#5fe0cf', hi: '#ffffff', glow: 0.6, at: Rt },
  { bg: '#c90f52', a: '#fff1d6', b: '#ffd9a0', hi: '#ffd02e', glow: 0, at: L },
  { bg: '#cf3608', a: '#fff1d6', b: '#ffe08a', hi: '#4a0718', glow: 0, at: Rt },
  { bg: '#120d2b', a: '#ffb52e', b: '#ff7a59', hi: '#fff6e0', glow: 0.8, at: L },
  { bg: '#ffb52e', a: '#6b0f33', b: '#c90f52', hi: '#c90f52', glow: 0, at: Rt },
  { bg: '#ffeee3', a: '#ff9d5c', b: '#f2789f', hi: '#c90f52', glow: 0, at: [0.5, 0.5, 1] },
  { bg: '#0a0f2e', a: '#8fb4ff', b: '#ffb52e', hi: '#fff1d6', glow: 0.5, at: C },
  { bg: '#1c0612', a: '#ffb52e', b: '#ff3d7f', hi: '#fff1d6', glow: 0.5, at: C },
]
const rgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
for (const s of SCENES) for (const k of ['bg', 'a', 'b', 'hi']) s[k] = rgb(s[k])

const VERT = `
attribute vec4 aFrom, aTo, aRnd;
uniform float uMix, uTime, uSwirl, uBurst, uPx, uYaw, uPOn, uCalm;
uniform vec2 uCenter, uScale, uPointer;
uniform vec3 uA, uB, uHi;
varying vec3 vCol; varying float vA, vSoft;
void main() {
  float d = aRnd.x * .38;
  float m = smoothstep(d, d + .62, uMix);
  float k = 4. * m * (1. - m);
  vec3 p = mix(aFrom.xyz, aTo.xyz, m);
  vec3 dir = vec3(cos(aRnd.w * 6.283), sin(aRnd.w * 6.283), aRnd.y - .5);
  p += dir * k * uBurst * (.25 + aRnd.z);
  float a = k * uSwirl * (.5 + aRnd.y);
  p.xy = mat2(cos(a), sin(a), -sin(a), cos(a)) * p.xy;
  float w = abs(mix(aFrom.w, aTo.w, m));
  w = max(w, mix(abs(aFrom.w), abs(aTo.w), m) * .7);
  float drift = uCalm * (.006 + .01 * smoothstep(2., 8., w));
  p.xy += drift * vec2(sin(uTime * .9 + aRnd.x * 40.), cos(uTime * .7 + aRnd.y * 40.));
  vec2 dv = p.xy - uPointer;
  p.xy += dv / (length(dv) + .02) * .13 * exp(-dot(dv, dv) * 16.) * uPOn;
  p.xz = mat2(cos(uYaw), sin(uYaw), -sin(uYaw), cos(uYaw)) * p.xz;
  float z = 1. / (1. - clamp(p.z, -2., 1.6) * .3);
  gl_Position = vec4(uCenter + p.xy * uScale * z, 0., 1.);
  gl_PointSize = max(1.5, uPx * w * z);
  float hi = mix(step(aFrom.w, 0.), step(aTo.w, 0.), m);
  vCol = mix(mix(uA, uB, step(.62, aRnd.z)), uHi, hi);
  float tw = .8 + .2 * sin(uTime * (1. + aRnd.x * 2.) + aRnd.w * 30.) * uCalm;
  vSoft = smoothstep(2., 6., w);
  vA = tw * mix(.95, .2, vSoft);
}`
const FRAG = `
precision mediump float;
uniform float uGlow; varying vec3 vCol; varying float vA, vSoft;
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  float a = (1. - smoothstep(mix(.55, .86, vSoft), 1., r)) * vA;
  gl_FragColor = vec4(vCol * a, a * (1. - uGlow));
}`

const mix = (a, b, t) => a + (b - a) * t
const mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t))
const ease = (t) => (t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2)

export function createEngine(canvas, onFrame) {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
  const small = Math.min(innerWidth, innerHeight) < 700
  const N = small ? 11000 : 18000
  const gl = canvas.getContext('webgl', { alpha: false, antialias: false })
  const themeMeta = document.querySelector('meta[name=theme-color]')

  const shapes = [
    S.ring(N), S.name(N, herNameHindi), S.orbits(N, age), S.story(N), S.temple(N),
    S.lights(N), S.two(N), S.petals(N), S.digits(N, String(oldYear)), S.name(N, herNameHindi),
  ]
  const dust = S.dust(N)

  let U = {}, bufFrom, bufTo, loaded = []
  if (gl) {
    const prog = gl.createProgram()
    for (const [type, src] of [[gl.VERTEX_SHADER, VERT], [gl.FRAGMENT_SHADER, FRAG]]) {
      const sh = gl.createShader(type)
      gl.shaderSource(sh, src)
      gl.compileShader(sh)
      if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(sh))
      gl.attachShader(prog, sh)
    }
    gl.linkProgram(prog)
    gl.useProgram(prog)
    const count = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS)
    for (let i = 0; i < count; i++) {
      const { name } = gl.getActiveUniform(prog, i)
      U[name] = gl.getUniformLocation(prog, name)
    }
    const attr = (name, data) => {
      const b = gl.createBuffer()
      const loc = gl.getAttribLocation(prog, name)
      gl.bindBuffer(gl.ARRAY_BUFFER, b)
      gl.bufferData(gl.ARRAY_BUFFER, data, gl.DYNAMIC_DRAW)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 0, 0)
      return b
    }
    bufFrom = attr('aFrom', dust)
    bufTo = attr('aTo', dust)
    attr('aRnd', Float32Array.from({ length: N * 4 }, Math.random))
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)
  }

  const load = (from, to) => {
    if (loaded[0] === from && loaded[1] === to) return
    loaded = [from, to]
    gl.bindBuffer(gl.ARRAY_BUFFER, bufFrom)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, from)
    gl.bindBuffer(gl.ARRAY_BUFFER, bufTo)
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, to)
  }

  let W = 0, H = 0, dpr = 1
  const resize = () => {
    dpr = Math.min(devicePixelRatio || 1, 2)
    W = canvas.clientWidth
    H = canvas.clientHeight
    canvas.width = W * dpr
    canvas.height = H * dpr
    gl?.viewport(0, 0, canvas.width, canvas.height)
  }
  resize()
  addEventListener('resize', resize)

  // Scene kahan aur kitna bada, CSS px mein
  const place = (i) => {
    const wide = W > H * 1.1
    if (wide) {
      const [x, y, s] = SCENES[i].at
      return [x * W, y * H, Math.min(H * 0.39, W * 0.235) * s]
    }
    return [W / 2, H * (i === 0 ? 0.5 : 0.35), Math.min(W * 0.43, H * 0.27)]
  }

  const ptr = { x: -9, y: -9, on: 0, want: 0 }
  const onMove = (e) => {
    ptr.x = e.clientX
    ptr.y = e.clientY
    ptr.want = 1
  }
  const onLeave = () => (ptr.want = 0)
  addEventListener('pointermove', onMove)
  addEventListener('pointerup', onLeave)
  addEventListener('pointercancel', onLeave)
  document.documentElement.addEventListener('pointerleave', onLeave)

  const state = { target: 0, s: 0, idle: true, live: false }
  let anim = null
  let raf, last = performance.now()

  const frame = (now) => {
    raf = requestAnimationFrame(frame)
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    onFrame?.(state)
    state.s += (state.target - state.s) * (1 - Math.exp(-dt * 6))
    if (Math.abs(state.target - state.s) < 0.0005) state.s = state.target

    let i = Math.min(SCENES.length - 1, Math.floor(state.s)), j = Math.min(SCENES.length - 1, i + 1)
    let t = state.s - i
    let from = shapes[i], to = shapes[j], burst = 0.25, swirl = i % 2 ? 1.1 : -1.1
    let done = null
    if (anim) {
      t = Math.min(1, (now - anim.start) / anim.ms)
      ;({ i, j, from, to, burst, swirl } = anim)
      if (t === 1) {
        done = anim.done
        anim = null
      }
      t = ease(t)
    } else if (state.idle) {
      from = to = dust
      j = i
      t = 0
    }
    if (calm) burst = swirl = 0

    const A = SCENES[i], B = SCENES[j]
    const bg = mix3(A.bg, B.bg, t)
    const css = `rgb(${bg.map((v) => Math.round(v * 255)).join(',')})`
    if (css !== state.css) {
      state.css = css
      document.body.style.backgroundColor = css
      themeMeta?.setAttribute('content', css)
    }

    if (gl) {
      load(from, to)
      const [cx, cy, sc] = mix3(place(i), place(j), t)
      ptr.on += (ptr.want - ptr.on) * Math.min(1, dt * 6)
      gl.clearColor(...bg, 1)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.uniform1f(U.uMix, t)
      gl.uniform1f(U.uTime, (now / 1000) % 1000)
      gl.uniform1f(U.uSwirl, swirl)
      gl.uniform1f(U.uBurst, burst)
      gl.uniform1f(U.uCalm, calm ? 0 : 1)
      gl.uniform1f(U.uPx, dpr * (sc / 180) * 2.5)
      gl.uniform1f(U.uYaw, calm ? 0 : Math.sin(now / 2600) * 0.16)
      gl.uniform1f(U.uPOn, state.idle ? 0 : ptr.on)
      gl.uniform1f(U.uGlow, mix(A.glow, B.glow, t))
      gl.uniform2f(U.uCenter, (cx / W) * 2 - 1, 1 - (cy / H) * 2)
      gl.uniform2f(U.uScale, (sc / W) * 2, (sc / H) * 2)
      gl.uniform2f(U.uPointer, (ptr.x - cx) / sc, (cy - ptr.y) / sc)
      gl.uniform3fv(U.uA, mix3(A.a, B.a, t))
      gl.uniform3fv(U.uB, mix3(A.b, B.b, t))
      gl.uniform3fv(U.uHi, mix3(A.hi, B.hi, t))
      gl.drawArrays(gl.POINTS, 0, N)
    }
    done?.()
  }
  raf = requestAnimationFrame(frame)

  const play = (o) =>
    new Promise((done) => {
      state.idle = false
      anim = { burst: 0.25, swirl: 1, ...o, start: performance.now(), done }
    })

  return {
    state,
    // drawn: screen px points jo usne banaye
    drawToRing(drawn) {
      const [cx, cy, sc] = place(0)
      const from = S.path(N, drawn.map(([x, y]) => [(x - cx) / sc, (cy - y) / sc]))
      return play({ from, to: shapes[0], i: 0, j: 0, ms: 1500, swirl: 0.6 })
    },
    dustToRing: () => play({ from: dust, to: shapes[0], i: 0, j: 0, ms: 1700 }),
    ringToName() {
      state.s = state.target = 1
      state.live = true // ab se scroll control karega
      return play({ from: shapes[0], to: shapes[1], i: 0, j: 1, ms: 1800 })
    },
    newYear() {
      const to = S.digits(N, String(newYear))
      const from = shapes[8]
      shapes[8] = to
      state.s = state.target
      return play({ from, to, i: 8, j: 8, ms: 2800, burst: 2.6, swirl: 1.6 })
    },
    destroy() {
      cancelAnimationFrame(raf)
      removeEventListener('resize', resize)
      removeEventListener('pointermove', onMove)
      removeEventListener('pointerup', onLeave)
      removeEventListener('pointercancel', onLeave)
      document.documentElement.removeEventListener('pointerleave', onLeave)
    },
  }
}
