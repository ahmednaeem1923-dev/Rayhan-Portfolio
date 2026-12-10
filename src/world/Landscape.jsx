import { useMemo } from 'react'
import * as THREE from 'three'
import {
  HALF, N, ROAD_HALF, ROAD_LENGTH, road, natural, riverFactor, riverAlong, riverOffset,
  RIVER_DIR, surfaceHeight, rng,
} from './track'

// ── Terrain ───────────────────────────────────────────────────
function buildTerrain() {
  const SEG = 200
  const geo = new THREE.PlaneGeometry(HALF * 2, HALF * 2, SEG, SEG)
  geo.rotateX(-Math.PI / 2)
  const pos = geo.attributes.position
  const count = pos.count
  const roadDist = new Float32Array(count)
  const nr = { d: 999, i: -1 }
  for (let v = 0; v < count; v++) {
    const x = pos.getX(v)
    const z = pos.getZ(v)
    pos.setY(v, surfaceHeight(x, z, false, nr))
    roadDist[v] = nr.d
  }
  geo.computeVertexNormals()
  const nrm = geo.attributes.normal
  const colors = new Float32Array(count * 3)
  const c = new THREE.Color()
  const grassA = new THREE.Color('#4f7a34')
  const grassB = new THREE.Color('#6f8f3a')
  const forest = new THREE.Color('#355e2a')
  const dirt = new THREE.Color('#8a7556')
  const rock = new THREE.Color('#77736b')
  const rockDark = new THREE.Color('#5c5a55')
  const snow = new THREE.Color('#eef1f4')
  const sand = new THREE.Color('#9c8b6a')
  for (let v = 0; v < count; v++) {
    const x = pos.getX(v)
    const y = pos.getY(v)
    const z = pos.getZ(v)
    const ny = nrm.getY(v)
    const n1 = 0.5 + 0.5 * Math.sin(x * 0.07 + Math.sin(z * 0.05) * 2) * Math.cos(z * 0.06)
    c.copy(grassA).lerp(grassB, n1)
    c.lerp(forest, Math.max(0, Math.sin(x * 0.023 + 1) * Math.sin(z * 0.019)) * 0.7)
    const steep = 1 - THREE.MathUtils.smoothstep(ny, 0.55, 0.78)
    c.lerp(n1 > 0.5 ? rock : rockDark, Math.max(steep, THREE.MathUtils.smoothstep(y, 30, 48)))
    c.lerp(snow, THREE.MathUtils.smoothstep(y, 58, 74))
    const rd = roadDist[v]
    c.lerp(dirt, (1 - THREE.MathUtils.smoothstep(rd, ROAD_HALF + 0.5, ROAD_HALF + 3.2)) * 0.9)
    c.lerp(sand, Math.min(1, riverFactor(x, z) * 1.4) * 0.85)
    const shade = 0.92 + 0.08 * Math.sin(x * 0.9) * Math.sin(z * 0.8)
    colors[v * 3] = c.r * shade
    colors[v * 3 + 1] = c.g * shade
    colors[v * 3 + 2] = c.b * shade
  }
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  return geo
}

// ── Road ribbon with painted texture ─────────────────────────
function roadTexture() {
  const cv = document.createElement('canvas')
  cv.width = 128
  cv.height = 256
  const g = cv.getContext('2d')
  g.fillStyle = '#35373a'
  g.fillRect(0, 0, 128, 256)
  const r = rng(7)
  for (let i = 0; i < 1600; i++) {
    const v = 40 + r() * 40
    g.fillStyle = `rgba(${v},${v},${v + 4},0.35)`
    g.fillRect(r() * 128, r() * 256, 1.5, 1.5)
  }
  g.fillStyle = '#e9e6dc'
  g.fillRect(6, 0, 4, 256)
  g.fillRect(118, 0, 4, 256)
  g.fillStyle = '#e8b33d'
  g.fillRect(62, 20, 4, 110)
  const t = new THREE.CanvasTexture(cv)
  t.wrapS = THREE.ClampToEdgeWrapping
  t.wrapT = THREE.RepeatWrapping
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 8
  return t
}

function buildRoad() {
  const positions = []
  const uvs = []
  const idx = []
  for (let k = 0; k <= N; k++) {
    const p = road[k % N]
    const nx = -p.tz
    const nz = p.tx
    const s = k === N ? ROAD_LENGTH : p.s
    positions.push(p.x + nx * ROAD_HALF, p.y + 0.04, p.z + nz * ROAD_HALF)
    positions.push(p.x - nx * ROAD_HALF, p.y + 0.04, p.z - nz * ROAD_HALF)
    uvs.push(0, s / 9, 1, s / 9)
    if (k < N) {
      const a = k * 2
      idx.push(a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
  }
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2))
  geo.setIndex(idx)
  geo.computeVertexNormals()
  return geo
}

// ── Bridges where the road crosses the river ─────────────────
function buildBridges() {
  const spans = []
  let cur = null
  for (let i = 0; i < N; i++) {
    const on = riverFactor(road[i].x, road[i].z) > 0.08
    if (on && !cur) cur = [i]
    else if (on) cur.push(i)
    else if (cur) {
      spans.push(cur)
      cur = null
    }
  }
  if (cur) spans.push(cur)

  const deck = []
  const deckIdx = []
  const rails = []
  const railIdx = []
  const posts = []
  const addStrip = (arr, idxArr, list) => {
    // list: array of [x,yTop,z,yBottom]
    const base = arr.length / 3
    list.forEach(([x, yt, z, yb]) => arr.push(x, yt, z, x, yb, z))
    for (let k = 0; k < list.length - 1; k++) {
      const a = base + k * 2
      idxArr.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
  }
  for (const span of spans) {
    const ext = [span[0] - 3, ...span, span[span.length - 1] + 3].map((i) => (i + N) % N)
    for (const side of [1, -1]) {
      const edge = ROAD_HALF + 0.15
      const list = ext.map((i) => {
        const p = road[i]
        return [p.x - p.tz * edge * side, p.y + 0.05, p.z + p.tx * edge * side, p.y - 1.3]
      })
      addStrip(deck, deckIdx, list)
      const rail = ext.map((i) => {
        const p = road[i]
        return [p.x - p.tz * edge * side, p.y + 1.05, p.z + p.tx * edge * side, p.y + 0.85]
      })
      addStrip(rails, railIdx, rail)
      ext.forEach((i, k) => {
        if (k % 2) return
        const p = road[i]
        posts.push([p.x - p.tz * edge * side, p.y + 0.5, p.z + p.tx * edge * side])
      })
    }
    // underside
    const under = []
    ext.forEach((i) => {
      const p = road[i]
      under.push([p.x - p.tz * (ROAD_HALF + 0.15), p.y - 1.3, p.z + p.tx * (ROAD_HALF + 0.15)])
      under.push([p.x + p.tz * (ROAD_HALF + 0.15), p.y - 1.3, p.z - p.tx * (ROAD_HALF + 0.15)])
    })
    const base = deck.length / 3
    under.forEach(([x, y, z]) => deck.push(x, y, z))
    for (let k = 0; k < ext.length - 1; k++) {
      const a = base + k * 2
      deckIdx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2, a, a + 2, a + 1, a + 1, a + 2, a + 3)
    }
  }
  const mk = (arr, idxArr) => {
    const g = new THREE.BufferGeometry()
    g.setAttribute('position', new THREE.Float32BufferAttribute(arr, 3))
    g.setIndex(idxArr)
    g.computeVertexNormals()
    return g
  }
  return { deck: mk(deck, deckIdx), rails: mk(rails, railIdx), posts }
}

// ── River water ribbon ───────────────────────────────────────
function buildWater() {
  const positions = []
  const idx = []
  const perp = new THREE.Vector2(RIVER_DIR.y, -RIVER_DIR.x)
  let k = 0
  for (let a = -190; a <= 190; a += 3) {
    const cx0 = RIVER_DIR.x * a
    const cz0 = RIVER_DIR.y * a
    // shift onto the meander centre line
    const off = riverOffset(cx0, cz0)
    const cx = cx0 - perp.x * off
    const cz = cz0 - perp.y * off
    const y = natural(cx, cz) - 6.5 + 2.4
    for (const s of [-1, 1]) positions.push(cx + perp.x * 8 * s, y, cz + perp.y * 8 * s)
    if (a > -190) {
      const b = (k - 1) * 2
      idx.push(b, b + 2, b + 1, b + 1, b + 2, b + 3)
    }
    k++
  }
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3))
  g.setIndex(idx)
  g.computeVertexNormals()
  return g
}

// ── Distant mountain ring ────────────────────────────────────
function buildMountains() {
  const r = rng(42)
  const list = []
  for (let i = 0; i < 26; i++) {
    const ang = (i / 26) * Math.PI * 2 + r() * 0.15
    const dist = 330 + r() * 80
    const h = 95 + r() * 110
    const w = 70 + r() * 60
    list.push({ x: Math.cos(ang) * dist, z: Math.sin(ang) * dist, h, w, rot: r() * Math.PI })
  }
  return list
}

export default function Landscape() {
  const terrain = useMemo(buildTerrain, [])
  const roadGeo = useMemo(buildRoad, [])
  const roadTex = useMemo(roadTexture, [])
  const bridges = useMemo(buildBridges, [])
  const water = useMemo(buildWater, [])
  const mountains = useMemo(buildMountains, [])

  return (
    <group>
      <mesh geometry={terrain} receiveShadow>
        <meshStandardMaterial vertexColors roughness={0.95} metalness={0} flatShading />
      </mesh>
      <mesh geometry={roadGeo} receiveShadow>
        <meshStandardMaterial map={roadTex} roughness={0.85} polygonOffset polygonOffsetFactor={-2} />
      </mesh>
      <mesh geometry={bridges.deck} castShadow receiveShadow>
        <meshStandardMaterial color="#6b4a2f" roughness={0.9} side={THREE.DoubleSide} />
      </mesh>
      <mesh geometry={bridges.rails} castShadow>
        <meshStandardMaterial color="#8a6239" roughness={0.8} side={THREE.DoubleSide} />
      </mesh>
      {bridges.posts.map((p, i) => (
        <mesh key={i} position={p} castShadow>
          <boxGeometry args={[0.22, 1.1, 0.22]} />
          <meshStandardMaterial color="#5a3d24" roughness={0.9} />
        </mesh>
      ))}
      <mesh geometry={water}>
        <meshStandardMaterial color="#3f7f95" roughness={0.12} metalness={0.35} transparent opacity={0.88} />
      </mesh>
      {mountains.map((m, i) => (
        <group key={i} position={[m.x, -10, m.z]} rotation={[0, m.rot, 0]}>
          <mesh position={[0, m.h / 2, 0]}>
            <coneGeometry args={[m.w, m.h, 6, 1]} />
            <meshStandardMaterial color="#5d6672" roughness={1} flatShading />
          </mesh>
          <mesh position={[0, m.h * 0.86, 0]}>
            <coneGeometry args={[m.w * 0.285, m.h * 0.285, 6, 1]} />
            <meshStandardMaterial color="#f2f4f7" roughness={0.9} flatShading />
          </mesh>
        </group>
      ))}
    </group>
  )
}

export { riverAlong }
