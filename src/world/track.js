// Pure maths for the world: road, terrain height, river and checkpoint layout.
// Everything is procedural, so the whole world ships as code — no heavy model files.
import * as THREE from 'three'
import { SECTIONS } from '../data/sections'

export function rng(seed) {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 4294967296
  }
}
export const smoothstep = (a, b, x) => {
  const t = Math.min(1, Math.max(0, (x - a) / (b - a)))
  return t * t * (3 - 2 * t)
}

export const HALF = 230 // terrain half-size
export const ROAD_HALF = 3.6 // half road width
export const BOUND = 190 // how far the rider may roam from centre

// ── Natural terrain ───────────────────────────────────────────
function hills(x, z) {
  return (
    7.5 * Math.sin(x * 0.018 + 0.5) * Math.cos(z * 0.021) +
    3.6 * Math.sin(x * 0.047 + 1.3) * Math.sin(z * 0.039 + 0.4) +
    1.4 * Math.sin(x * 0.11 + 2) * Math.cos(z * 0.097 + 1) +
    0.45 * Math.sin(x * 0.31) * Math.sin(z * 0.27)
  )
}
function rim(x, z) {
  const r = Math.hypot(x, z)
  return r > 158 ? Math.pow(r - 158, 1.55) * 0.06 : 0
}

// ── River (meanders across the map, crossing the road twice) ──
const RDIR = new THREE.Vector2(1, 0.38).normalize()
export const riverAlong = (x, z) => x * RDIR.x + z * RDIR.y
export function riverOffset(x, z) {
  const along = riverAlong(x, z)
  return x * RDIR.y - z * RDIR.x - 6 * Math.sin(along * 0.03)
}
export function riverFactor(x, z) {
  const d = riverOffset(x, z)
  return Math.exp(-(d * d) / (2 * 5.5 * 5.5))
}
export const RIVER_DIR = RDIR

export const natural = (x, z) => hills(x, z) + rim(x, z)

// ── Road ──────────────────────────────────────────────────────
const CTRL = [
  [0, -112], [58, -98], [104, -55], [116, 6], [92, 66], [38, 104],
  [-28, 108], [-86, 78], [-116, 20], [-106, -42], [-60, -92],
]
export const curve = new THREE.CatmullRomCurve3(
  CTRL.map(([x, z]) => new THREE.Vector3(x, 0, z)),
  true,
  'centripetal',
)
export const N = 720
const pts = curve.getSpacedPoints(N)
pts.pop()

export const road = pts.map((p) => ({ x: p.x, z: p.z, y: 0, tx: 0, tz: 1, s: 0 }))
{
  let ys = road.map((p) => natural(p.x, p.z) * 0.85)
  const W = 22
  for (let pass = 0; pass < 4; pass++) {
    const next = new Array(N)
    for (let i = 0; i < N; i++) {
      let sum = 0
      for (let k = -W; k <= W; k++) sum += ys[(i + k + N) % N]
      next[i] = sum / (2 * W + 1)
    }
    ys = next
  }
  let s = 0
  for (let i = 0; i < N; i++) {
    const p = road[i]
    const a = road[(i - 1 + N) % N]
    const b = road[(i + 1) % N]
    const tx = b.x - a.x
    const tz = b.z - a.z
    const l = Math.hypot(tx, tz)
    p.tx = tx / l
    p.tz = tz / l
    p.y = ys[i] + 0.6
    if (i > 0) s += Math.hypot(p.x - road[i - 1].x, p.z - road[i - 1].z)
    p.s = s
  }
}
export const ROAD_LENGTH = road[N - 1].s + Math.hypot(road[0].x - road[N - 1].x, road[0].z - road[N - 1].z)

let minR = Infinity
let maxR = 0
for (const p of road) {
  const r = Math.hypot(p.x, p.z)
  minR = Math.min(minR, r)
  maxR = Math.max(maxR, r)
}
const NEAR_MIN = minR - 25
const NEAR_MAX = maxR + 25

export function nearestRoad(x, z) {
  let best = 0
  let bd = Infinity
  for (let i = 0; i < N; i++) {
    const dx = road[i].x - x
    const dz = road[i].z - z
    const d = dx * dx + dz * dz
    if (d < bd) {
      bd = d
      best = i
    }
  }
  return { i: best, d: Math.sqrt(bd), y: road[best].y }
}

// ── Checkpoints (one per portfolio section) ───────────────────
export const CHECKPOINTS = SECTIONS.map((sec, k) => {
  let i = Math.round(((k + 0.35) / SECTIONS.length) * N) % N
  let guard = 0
  while (riverFactor(road[i].x, road[i].z) > 0.01 && guard++ < 200) i = (i + 4) % N
  const p = road[i]
  const side = k % 2 === 0 ? 1 : -1
  const nx = -p.tz * side
  const nz = p.tx * side
  const off = 12.5
  const x = p.x + nx * off
  const z = p.z + nz * off
  return {
    ...sec,
    index: i,
    x,
    z,
    y: p.y,
    // object faces the road
    rotY: Math.atan2(p.x - x, p.z - z),
  }
})

// ── Combined surface height ───────────────────────────────────
// forBike=true: on the tarmac (and bridges) you ride on the road surface.
export function surfaceHeight(x, z, forBike = false, nrOut) {
  const r = Math.hypot(x, z)
  let h = natural(x, z)
  const rf = riverFactor(x, z)
  h -= 6.5 * rf
  if (r > NEAR_MIN && r < NEAR_MAX) {
    const nr = nearestRoad(x, z)
    if (nrOut) {
      nrOut.d = nr.d
      nrOut.i = nr.i
    }
    if (forBike && nr.d < ROAD_HALF + 0.5) return nr.y
    const w = 1 - smoothstep(ROAD_HALF + 0.6, ROAD_HALF + 8, nr.d)
    const flat = h + (nr.y - 0.18 - h) * w
    // near the river keep whichever is lower, so the channel stays open under the bridge
    h = flat + (Math.min(flat, h) - flat) * Math.min(1, rf * 3)
  } else if (nrOut) {
    nrOut.d = 999
    nrOut.i = -1
  }
  for (const cp of CHECKPOINTS) {
    const d = Math.hypot(x - cp.x, z - cp.z)
    if (d < 16) {
      const pw = 1 - smoothstep(8, 16, d)
      h += (cp.y - 0.05 - h) * pw
    }
  }
  return h
}

export const START = (() => {
  const p = road[0]
  return { x: p.x, z: p.z, y: p.y, heading: Math.atan2(p.tx, p.tz) }
})()

if (typeof window !== 'undefined' && window.location.hash === '#debug') {
  window.__cp = CHECKPOINTS
  window.__road = road
}
