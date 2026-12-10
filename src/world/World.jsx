import { Suspense, useEffect, useRef } from 'react'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { Sky } from '@react-three/drei'
import * as THREE from 'three'
import Landscape from './Landscape'
import Scenery, { treeBlock } from './Scenery'
import Checkpoints from './Checkpoints'
import Motorcycle from './Motorcycle'
import { BOUND, CHECKPOINTS, START, surfaceHeight } from './track'
import { bike, input } from './state'

const SUN = new THREE.Vector3(120, 38, -90).normalize()
const FOG = '#cdb8a0'
const tmpV = new THREE.Vector3()

function Rig({ mode, paused, onNear, onSpeed }) {
  const root = useRef()
  const lean = useRef()
  const fw = useRef()
  const rw = useRef()
  const sun = useRef()
  const nearRef = useRef(null)
  const lastSpeed = useRef(-1)
  const { camera, scene, size } = useThree()
  const camTarget = useRef(new THREE.Vector3())
  const look = useRef(new THREE.Vector3(START.x, START.y + 1, START.z))
  const nr = useRef({ d: 0, i: 0 })

  useEffect(() => {
    scene.add(sun.current.target)
    camera.position.set(START.x + 10, START.y + 5, START.z - 8)
  }, [camera, scene])

  useFrame(({ clock }, rawDt) => {
    const dt = Math.min(rawDt, 0.05)
    const riding = mode === 'ride' && !paused

    // ── motorcycle physics (arcade) ──
    const steer = riding ? (input.left ? 1 : 0) - (input.right ? 1 : 0) : 0
    const onRoad = nr.current.d < 4.6
    const maxF = onRoad ? 30 : 14
    if (riding && input.forward) bike.speed += (onRoad ? 13 : 8) * dt
    else if (riding && input.back) bike.speed -= (bike.speed > 0.5 ? 24 : 7) * dt
    else bike.speed -= Math.sign(bike.speed) * Math.min(Math.abs(bike.speed), (paused || mode !== 'ride' ? 20 : 5) * dt)
    if (bike.speed > maxF) bike.speed = THREE.MathUtils.lerp(bike.speed, maxF, 1 - Math.exp(-3 * dt))
    bike.speed = Math.max(-6, bike.speed)

    const grip = THREE.MathUtils.clamp(Math.abs(bike.speed) / 7, 0, 1)
    const turnRate = 1.75 - Math.min(0.75, Math.abs(bike.speed) / 40)
    bike.heading += steer * turnRate * grip * Math.sign(bike.speed || 1) * dt

    const fx = Math.sin(bike.heading)
    const fz = Math.cos(bike.heading)
    let nx = bike.x + fx * bike.speed * dt
    let nz = bike.z + fz * bike.speed * dt

    // keep inside the valley
    const r = Math.hypot(nx, nz)
    if (r > BOUND) {
      nx *= BOUND / r
      nz *= BOUND / r
      bike.speed *= 0.6
    }
    // don't ride through checkpoint buildings
    for (const cp of CHECKPOINTS) {
      const dx = nx - cp.x
      const dz = nz - cp.z
      const d = Math.hypot(dx, dz)
      if (d < 3.6) {
        nx = cp.x + (dx / (d || 1)) * 3.6
        nz = cp.z + (dz / (d || 1)) * 3.6
        bike.speed *= 0.9
      }
    }
    const hit = { x: nx, z: nz }
    if (treeBlock(nx, nz, hit)) {
      nx = hit.x
      nz = hit.z
      bike.speed *= 0.85
    }
    bike.x = nx
    bike.z = nz
    const gy = surfaceHeight(bike.x, bike.z, true, nr.current)
    bike.y = THREE.MathUtils.lerp(bike.y, gy, 1 - Math.exp(-18 * dt))
    const ahead = surfaceHeight(bike.x + fx * 0.9, bike.z + fz * 0.9, true)
    const behind = surfaceHeight(bike.x - fx * 0.9, bike.z - fz * 0.9, true)
    const pitch = -Math.atan2(ahead - behind, 1.8)
    bike.pitch = THREE.MathUtils.lerp(bike.pitch, pitch, 1 - Math.exp(-8 * dt))
    const targetLean = -steer * THREE.MathUtils.clamp(bike.speed / 18, 0, 1) * 0.42
    bike.lean = THREE.MathUtils.lerp(bike.lean, targetLean, 1 - Math.exp(-6 * dt))
    bike.wheel += (bike.speed / 0.36) * dt

    root.current.position.set(bike.x, bike.y + 0.07, bike.z)
    root.current.rotation.set(0, bike.heading, 0)
    root.current.rotateX(bike.pitch)
    lean.current.rotation.z = bike.lean
    fw.current.rotation.x = bike.wheel
    rw.current.rotation.x = bike.wheel

    // ── camera ──
    const t = clock.elapsedTime
    if (mode === 'ride') {
      const back = 7.2 + Math.max(0, bike.speed) * 0.06 + (size.width < size.height ? 3 : 0)
      camTarget.current.set(bike.x - fx * back, bike.y + 3.1 + (size.width < size.height ? 1 : 0), bike.z - fz * back)
    } else {
      // slow cinematic orbit, rider framed on the right of the screen
      const a = bike.heading + 0.9 + Math.sin(t * 0.08) * 0.5
      camTarget.current.set(bike.x + Math.sin(a) * 11, bike.y + 4.2 + Math.sin(t * 0.3) * 0.4, bike.z + Math.cos(a) * 11)
    }
    const groundAtCam = surfaceHeight(camTarget.current.x, camTarget.current.z)
    camTarget.current.y = Math.max(camTarget.current.y, groundAtCam + 1.2)
    camera.position.lerp(camTarget.current, 1 - Math.exp(-(mode === 'ride' ? 4 : 1.5) * dt))
    if (mode === 'ride') {
      tmpV.set(bike.x + fx * 3, bike.y + 1.3, bike.z + fz * 3)
    } else {
      // look a little to the left of the bike so it sits right of the welcome text
      const dx = bike.x - camera.position.x
      const dz = bike.z - camera.position.z
      const l = Math.hypot(dx, dz) || 1
      const shift = size.width > 760 ? 3.6 : 0
      tmpV.set(bike.x + (dz / l) * shift, bike.y + 1.6, bike.z - (dx / l) * shift)
    }
    look.current.lerp(tmpV, 1 - Math.exp(-(mode === 'ride' ? 8 : 3) * dt))
    camera.lookAt(look.current)

    // shadow camera follows the rider
    sun.current.position.set(bike.x + SUN.x * 60, bike.y + SUN.y * 60, bike.z + SUN.z * 60)
    sun.current.target.position.set(bike.x, bike.y, bike.z)

    // ── nearest checkpoint ──
    let near = null
    if (mode === 'ride') {
      let best = 14.5
      for (const cp of CHECKPOINTS) {
        const d = Math.hypot(bike.x - cp.x, bike.z - cp.z)
        if (d < best) {
          best = d
          near = cp.id
        }
      }
    }
    if (near !== nearRef.current) {
      nearRef.current = near
      onNear(near)
    }
    const kmh = Math.round(Math.abs(bike.speed) * 3.6)
    if (kmh !== lastSpeed.current) {
      lastSpeed.current = kmh
      onSpeed(kmh)
    }
  })

  return (
    <>
      <directionalLight
        ref={sun}
        intensity={2.6}
        color="#ffe2b8"
        castShadow
        shadow-mapSize={[2048, 2048]}
        shadow-camera-left={-38}
        shadow-camera-right={38}
        shadow-camera-top={38}
        shadow-camera-bottom={-38}
        shadow-camera-near={1}
        shadow-camera-far={160}
        shadow-bias={-0.0004}
        shadow-normalBias={0.04}
      />
      <Motorcycle ref={root} leanRef={lean} frontWheel={fw} rearWheel={rw} />
    </>
  )
}

function Ready({ onReady }) {
  const done = useRef(false)
  useFrame(() => {
    if (!done.current) {
      done.current = true
      requestAnimationFrame(() => onReady())
    }
  })
  return null
}

export default function World({ mode, paused, near, onNear, onSpeed, onReady }) {
  return (
    <Canvas
      className="world-canvas"
      shadows={{ type: THREE.PCFShadowMap }}
      dpr={[1, 1.5]}
      gl={{ antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false }}
      camera={{ fov: 55, near: 0.3, far: 1100 }}
      onCreated={({ gl }) => {
        gl.toneMapping = THREE.ACESFilmicToneMapping
        gl.toneMappingExposure = 1.12
      }}
    >
      <color attach="background" args={[FOG]} />
      <fog attach="fog" args={[FOG, 90, 520]} />
      <Sky distance={4500} sunPosition={SUN.toArray()} turbidity={7} rayleigh={1.6} mieCoefficient={0.006} mieDirectionalG={0.85} />
      <hemisphereLight args={['#cfe0ff', '#5a4a33', 0.85]} />
      <ambientLight intensity={0.15} />
      <Landscape />
      <Scenery />
      <Suspense fallback={null}>
        <Checkpoints near={near} mode={mode} />
      </Suspense>
      <Rig mode={mode} paused={paused} onNear={onNear} onSpeed={onSpeed} />
      <Ready onReady={onReady} />
    </Canvas>
  )
}
