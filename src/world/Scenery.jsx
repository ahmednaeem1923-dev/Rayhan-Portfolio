import { useLayoutEffect, useMemo, useRef } from 'react'
import * as THREE from 'three'
import { CHECKPOINTS, HALF, ROAD_HALF, nearestRoad, riverFactor, rng, surfaceHeight } from './track'

let cached = null
export function getScatter() {
  if (!cached) cached = scatter()
  return cached
}

// spatial hash of tree trunks for simple collision
const CELL = 8
let grid = null
export function treeBlock(x, z, out) {
  if (!grid) {
    grid = new Map()
    for (const t of getScatter().trees) {
      const k = `${Math.floor(t.x / CELL)},${Math.floor(t.z / CELL)}`
      if (!grid.has(k)) grid.set(k, [])
      grid.get(k).push(t)
    }
  }
  const cx = Math.floor(x / CELL)
  const cz = Math.floor(z / CELL)
  for (let i = -1; i <= 1; i++)
    for (let j = -1; j <= 1; j++) {
      const list = grid.get(`${cx + i},${cz + j}`)
      if (!list) continue
      for (const t of list) {
        const dx = x - t.x
        const dz = z - t.z
        const r = 0.75 * t.s + 0.45
        const d = Math.hypot(dx, dz)
        if (d < r) {
          out.x = t.x + (dx / (d || 1)) * r
          out.z = t.z + (dz / (d || 1)) * r
          return true
        }
      }
    }
  return false
}

function scatter() {
  const r = rng(1234)
  const trees = []
  const rocks = []
  let tries = 0
  while (trees.length < 1300 && tries++ < 9000) {
    // cluster trees into forests with a density field
    const x = (r() * 2 - 1) * (HALF - 15)
    const z = (r() * 2 - 1) * (HALF - 15)
    const density = 0.5 + 0.5 * Math.sin(x * 0.031 + 0.7) * Math.sin(z * 0.027 + 1.9)
    if (r() > density * 1.1) continue
    if (riverFactor(x, z) > 0.15) continue
    if (CHECKPOINTS.some((c) => Math.hypot(c.x - x, c.z - z) < 17)) continue
    const nr = nearestRoad(x, z)
    if (nr.d < ROAD_HALF + 5) continue
    if (Math.hypot(x, z) < 0) continue
    const y = surfaceHeight(x, z)
    if (y > 44) continue
    trees.push({ x, y, z, s: 0.75 + r() * 0.75, h: r(), rot: r() * Math.PI })
  }
  tries = 0
  while (rocks.length < 160 && tries++ < 3000) {
    const x = (r() * 2 - 1) * (HALF - 10)
    const z = (r() * 2 - 1) * (HALF - 10)
    if (CHECKPOINTS.some((c) => Math.hypot(c.x - x, c.z - z) < 14)) continue
    if (nearestRoad(x, z).d < ROAD_HALF + 3) continue
    const y = surfaceHeight(x, z)
    rocks.push({ x, y, z, s: 0.4 + r() * r() * 2.6, rx: r() * 3, ry: r() * 3 })
  }
  return { trees, rocks }
}

const tmp = new THREE.Object3D()
const col = new THREE.Color()

export default function Scenery() {
  const { trees, rocks } = useMemo(getScatter, [])
  const trunks = useRef()
  const leaves = useRef()
  const leaves2 = useRef()
  const rockRef = useRef()

  useLayoutEffect(() => {
    trees.forEach((t, i) => {
      tmp.position.set(t.x, t.y + 1.1 * t.s, t.z)
      tmp.rotation.set(0, t.rot, 0)
      tmp.scale.setScalar(t.s)
      tmp.updateMatrix()
      trunks.current.setMatrixAt(i, tmp.matrix)
      tmp.position.set(t.x, t.y + 4.2 * t.s, t.z)
      tmp.updateMatrix()
      leaves.current.setMatrixAt(i, tmp.matrix)
      tmp.position.set(t.x, t.y + 6.1 * t.s, t.z)
      tmp.scale.setScalar(t.s * 0.72)
      tmp.updateMatrix()
      leaves2.current.setMatrixAt(i, tmp.matrix)
      col.setHSL(0.27 + t.h * 0.08, 0.42 + t.h * 0.15, 0.2 + t.h * 0.1)
      leaves.current.setColorAt(i, col)
      col.offsetHSL(0, 0, 0.04)
      leaves2.current.setColorAt(i, col)
    })
    ;[trunks, leaves, leaves2].forEach((m) => {
      m.current.instanceMatrix.needsUpdate = true
      if (m.current.instanceColor) m.current.instanceColor.needsUpdate = true
      m.current.computeBoundingSphere()
    })
    rocks.forEach((k, i) => {
      tmp.position.set(k.x, k.y + k.s * 0.3, k.z)
      tmp.rotation.set(k.rx, k.ry, 0)
      tmp.scale.set(k.s, k.s * 0.7, k.s * 0.9)
      tmp.updateMatrix()
      rockRef.current.setMatrixAt(i, tmp.matrix)
    })
    rockRef.current.instanceMatrix.needsUpdate = true
    rockRef.current.computeBoundingSphere()
  }, [trees, rocks])

  return (
    <group>
      <instancedMesh ref={trunks} args={[null, null, trees.length]} castShadow>
        <cylinderGeometry args={[0.18, 0.28, 2.2, 5]} />
        <meshStandardMaterial color="#5b4030" roughness={1} />
      </instancedMesh>
      <instancedMesh ref={leaves} args={[null, null, trees.length]} castShadow>
        <coneGeometry args={[1.9, 4.6, 7]} />
        <meshStandardMaterial roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh ref={leaves2} args={[null, null, trees.length]} castShadow>
        <coneGeometry args={[1.9, 4, 7]} />
        <meshStandardMaterial roughness={0.9} flatShading />
      </instancedMesh>
      <instancedMesh ref={rockRef} args={[null, null, rocks.length]} castShadow receiveShadow>
        <dodecahedronGeometry args={[1, 0]} />
        <meshStandardMaterial color="#8a867d" roughness={1} flatShading />
      </instancedMesh>
    </group>
  )
}
