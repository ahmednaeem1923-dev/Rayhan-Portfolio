import { useMemo, useRef } from 'react'
import { useFrame, useLoader } from '@react-three/fiber'
import { Html } from '@react-three/drei'
import * as THREE from 'three'
import { CHECKPOINTS } from './track'
import { bike } from './state'
import { profile } from '../data/profile'
import arduinoRobot from '../assets/photos/arduino-robot.jpg'
import solarCar2 from '../assets/photos/solar-car-2.jpg'
import teamBuild from '../assets/photos/team-build.jpg'
import lanternNight from '../assets/photos/lantern-night.jpg'
import campusBuilding from '../assets/photos/campus-building.jpg'

const wood = { color: '#7a5434', roughness: 0.9 }
const woodDark = { color: '#4e3522', roughness: 0.95 }
const stone = { color: '#cfc6b4', roughness: 0.85 }

function Post({ position, h = 2.6 }) {
  return (
    <mesh position={[position[0], h / 2, position[2]]} castShadow>
      <boxGeometry args={[0.18, h, 0.18]} />
      <meshStandardMaterial {...woodDark} />
    </mesh>
  )
}

// A framed photo; height follows the picture's own aspect ratio.
function PhotoFrame({ src, w = 1.6, position, rotation = [0, 0, 0], stand = 0 }) {
  const tex = useLoader(THREE.TextureLoader, src)
  tex.colorSpace = THREE.SRGBColorSpace
  const h = (w * tex.image.height) / tex.image.width
  return (
    <group position={position} rotation={rotation}>
      {stand > 0 && (
        <>
          {[-1, 1].map((sx) => (
            <mesh key={sx} position={[sx * (w / 2 - 0.1), -stand / 2 - h / 2 + 0.2, -0.05]} castShadow>
              <boxGeometry args={[0.09, stand + 0.4, 0.09]} />
              <meshStandardMaterial {...woodDark} />
            </mesh>
          ))}
        </>
      )}
      <mesh position={[0, 0, -0.03]} castShadow>
        <boxGeometry args={[w + 0.16, h + 0.16, 0.06]} />
        <meshStandardMaterial color="#2a1d13" roughness={0.8} />
      </mesh>
      <mesh position={[0, 0, 0.005]}>
        <planeGeometry args={[w, h]} />
        <meshBasicMaterial map={tex} toneMapped={false} />
      </mesh>
    </group>
  )
}

function AboutSign() {
  const tex = useLoader(THREE.TextureLoader, profile.photo)
  tex.colorSpace = THREE.SRGBColorSpace
  return (
    <group>
      <Post position={[-1.6, 0, 0]} h={3.4} />
      <Post position={[1.6, 0, 0]} h={3.4} />
      <mesh position={[0, 2.55, 0]} castShadow>
        <boxGeometry args={[3.6, 2.1, 0.14]} />
        <meshStandardMaterial {...wood} />
      </mesh>
      <mesh position={[-0.75, 2.55, 0.08]}>
        <planeGeometry args={[1.25, 1.66]} />
        <meshStandardMaterial map={tex} roughness={0.8} />
      </mesh>
      {[0.35, 0, -0.35].map((y, i) => (
        <mesh key={y} position={[0.75, 2.6 + y, 0.08]}>
          <planeGeometry args={[i === 0 ? 1.3 : 1.0, 0.12]} />
          <meshStandardMaterial color={i === 0 ? '#e8a33d' : '#e9dfc9'} />
        </mesh>
      ))}
    </group>
  )
}

function University() {
  return (
    <group>
      <mesh position={[0, 0.2, 0]} receiveShadow castShadow>
        <boxGeometry args={[7, 0.4, 4.6]} />
        <meshStandardMaterial {...stone} />
      </mesh>
      <mesh position={[0, 0.5, 0]} castShadow>
        <boxGeometry args={[6.2, 0.3, 3.9]} />
        <meshStandardMaterial {...stone} />
      </mesh>
      {[-2.4, -0.8, 0.8, 2.4].map((x) => (
        <mesh key={x} position={[x, 2.1, 1.4]} castShadow>
          <cylinderGeometry args={[0.24, 0.28, 3, 10]} />
          <meshStandardMaterial color="#ece5d6" roughness={0.7} />
        </mesh>
      ))}
      <mesh position={[0, 2.1, -0.4]} castShadow>
        <boxGeometry args={[6, 3, 2.6]} />
        <meshStandardMaterial color="#b9a98d" roughness={0.9} />
      </mesh>
      <mesh position={[0, 3.75, 0.15]} castShadow>
        <boxGeometry args={[6.6, 0.35, 3.8]} />
        <meshStandardMaterial {...stone} />
      </mesh>
      <mesh position={[0, 4.55, 0.15]} rotation={[0, Math.PI / 4, 0]} scale={[1, 1, 0.62]} castShadow>
        <coneGeometry args={[4.7, 1.3, 4]} />
        <meshStandardMaterial color="#8c3b2a" roughness={0.8} />
      </mesh>
      <mesh position={[0, 1.4, 0.92]}>
        <boxGeometry args={[1.2, 2, 0.1]} />
        <meshStandardMaterial color="#3b2a1d" />
      </mesh>
      <PhotoFrame src={campusBuilding} w={1.9} position={[-4.6, 1.9, 1.6]} rotation={[0, 0.35, 0]} stand={1.3} />
    </group>
  )
}

function TechDisplay() {
  const g = useRef()
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.35
  })
  return (
    <group>
      <mesh position={[0, 0.35, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[2.4, 2.6, 0.7, 8]} />
        <meshStandardMaterial color="#2b3036" roughness={0.5} metalness={0.5} />
      </mesh>
      <mesh position={[0, 0.72, 0]}>
        <cylinderGeometry args={[2.2, 2.2, 0.05, 32]} />
        <meshStandardMaterial color="#5ad1c4" emissive="#5ad1c4" emissiveIntensity={1.2} />
      </mesh>
      <group ref={g} position={[0, 2.6, 0]}>
        {[0, 1, 2].map((i) => {
          const a = (i / 3) * Math.PI * 2
          return (
            <group key={i} position={[Math.sin(a) * 1.4, i * 0.25, Math.cos(a) * 1.4]} rotation={[0, a, 0]}>
              <mesh>
                <boxGeometry args={[1.6, 1.0, 0.06]} />
                <meshStandardMaterial color="#0f1c1f" emissive={['#5ad1c4', '#7fb0ff', '#e8a33d'][i]} emissiveIntensity={0.55} />
              </mesh>
              {[0.25, 0.05, -0.15].map((y, j) => (
                <mesh key={y} position={[-0.25 + j * 0.1, y, 0.04]}>
                  <planeGeometry args={[0.9 - j * 0.2, 0.06]} />
                  <meshBasicMaterial color="#e9fffb" />
                </mesh>
              ))}
            </group>
          )
        })}
      </group>
    </group>
  )
}

function Workshop() {
  return (
    <group>
      <mesh position={[0, 0.05, 0]} receiveShadow>
        <boxGeometry args={[6.5, 0.1, 5]} />
        <meshStandardMaterial color="#6d6a63" roughness={1} />
      </mesh>
      {[[-2.9, -2.1], [2.9, -2.1], [-2.9, 2.1], [2.9, 2.1]].map(([x, z]) => (
        <mesh key={`${x}${z}`} position={[x, 1.6, z]} castShadow>
          <boxGeometry args={[0.2, 3.2, 0.2]} />
          <meshStandardMaterial {...woodDark} />
        </mesh>
      ))}
      <mesh position={[0, 3.3, 0]} rotation={[0.14, 0, 0]} castShadow>
        <boxGeometry args={[6.8, 0.15, 5.4]} />
        <meshStandardMaterial color="#5f7a8a" roughness={0.6} metalness={0.4} />
      </mesh>
      <mesh position={[0, 1.5, -2.2]} castShadow receiveShadow>
        <boxGeometry args={[6, 2.6, 0.15]} />
        <meshStandardMaterial {...wood} />
      </mesh>
      <PhotoFrame src={arduinoRobot} w={1.2} position={[1.0, 2.0, -2.1]} />
      <PhotoFrame src={solarCar2} w={1.4} position={[2.45, 1.95, -2.1]} />
      {/* desk + monitor */}
      <mesh position={[-1.2, 0.85, -1.4]} castShadow>
        <boxGeometry args={[2.4, 0.12, 1]} />
        <meshStandardMaterial {...wood} />
      </mesh>
      {[-2.3, -0.1].map((x) => (
        <mesh key={x} position={[x, 0.42, -1.4]}>
          <boxGeometry args={[0.1, 0.8, 0.9]} />
          <meshStandardMaterial {...woodDark} />
        </mesh>
      ))}
      <mesh position={[-1.2, 1.45, -1.65]} castShadow>
        <boxGeometry args={[1.3, 0.8, 0.06]} />
        <meshStandardMaterial color="#111" emissive="#7fb0ff" emissiveIntensity={0.6} />
      </mesh>
      <mesh position={[-1.2, 1.0, -1.65]}>
        <boxGeometry args={[0.1, 0.3, 0.1]} />
        <meshStandardMaterial color="#222" />
      </mesh>
      {/* the line-following robot */}
      <group position={[1.6, 0.25, 0.4]} rotation={[0, -0.5, 0]}>
        <mesh castShadow>
          <boxGeometry args={[0.9, 0.18, 1.2]} />
          <meshStandardMaterial color="#1f6f4a" roughness={0.6} />
        </mesh>
        <mesh position={[0, 0.2, 0.45]}>
          <boxGeometry args={[0.5, 0.18, 0.12]} />
          <meshStandardMaterial color="#2a6fb0" />
        </mesh>
        {[[-0.5, -0.35], [0.5, -0.35]].map(([x, z]) => (
          <mesh key={x} position={[x, -0.02, z]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.22, 0.22, 0.12, 14]} />
            <meshStandardMaterial color="#e8a33d" />
          </mesh>
        ))}
      </group>
      <mesh position={[1.6, 0.11, 0.4]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[1.1, 1.22, 40]} />
        <meshBasicMaterial color="#111" />
      </mesh>
    </group>
  )
}

function TimelineBoard() {
  return (
    <group>
      <Post position={[-2.6, 0, 0]} h={3} />
      <Post position={[2.6, 0, 0]} h={3} />
      <mesh position={[0, 2.0, 0]} castShadow>
        <boxGeometry args={[5.6, 1.8, 0.12]} />
        <meshStandardMaterial color="#20232a" roughness={0.6} />
      </mesh>
      <mesh position={[0, 2.0, 0.07]}>
        <planeGeometry args={[4.8, 0.06]} />
        <meshBasicMaterial color="#c9a7ff" />
      </mesh>
      {[-1.8, 0, 1.8].map((x, i) => (
        <group key={x} position={[x, 2.0, 0.08]}>
          <mesh>
            <circleGeometry args={[0.18, 20]} />
            <meshBasicMaterial color={['#c9a7ff', '#7fb0ff', '#e8a33d'][i]} />
          </mesh>
          <mesh position={[0, i % 2 ? -0.48 : 0.48, 0]}>
            <planeGeometry args={[1.1, 0.42]} />
            <meshBasicMaterial color="#e9e4f7" transparent opacity={0.85} />
          </mesh>
        </group>
      ))}
      <PhotoFrame src={teamBuild} w={2.1} position={[4.3, 1.9, 0.6]} rotation={[0, -0.4, 0]} stand={1.2} />
    </group>
  )
}

function Trophy() {
  const g = useRef()
  const points = useMemo(
    () =>
      [
        [0, 0], [0.45, 0], [0.45, 0.12], [0.16, 0.2], [0.12, 0.6], [0.2, 0.7],
        [0.55, 0.95], [0.62, 1.5], [0.56, 1.52], [0.48, 1.0], [0, 0.85],
      ].map(([x, y]) => new THREE.Vector2(x, y)),
    [],
  )
  useFrame((_, dt) => {
    if (g.current) g.current.rotation.y += dt * 0.6
  })
  return (
    <group>
      <mesh position={[0, 0.6, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.6, 1.2, 1.6]} />
        <meshStandardMaterial color="#2a2c31" roughness={0.4} metalness={0.3} />
      </mesh>
      <mesh position={[0, 1.24, 0]}>
        <boxGeometry args={[1.7, 0.08, 1.7]} />
        <meshStandardMaterial color="#f4c84a" emissive="#f4c84a" emissiveIntensity={0.4} />
      </mesh>
      <group ref={g} position={[0, 1.28, 0]} scale={1.4}>
        <mesh castShadow>
          <latheGeometry args={[points, 28]} />
          <meshStandardMaterial color="#f4c84a" metalness={1} roughness={0.22} side={THREE.DoubleSide} />
        </mesh>
        {[-1, 1].map((s) => (
          <mesh key={s} position={[s * 0.68, 1.15, 0]} rotation={[0, 0, Math.PI / 2]}>
            <torusGeometry args={[0.2, 0.04, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#f4c84a" metalness={1} roughness={0.22} />
          </mesh>
        ))}
      </group>
    </group>
  )
}

function Campsite() {
  const flame = useRef()
  const light = useRef()
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const f = 1 + Math.sin(t * 13) * 0.08 + Math.sin(t * 7.3) * 0.1
    if (flame.current) flame.current.scale.set(1, f, 1)
    if (light.current) light.current.intensity = 6 * f
  })
  return (
    <group>
      {/* tent */}
      <mesh position={[-1.8, 1.15, -1]} rotation={[0, Math.PI / 4, 0]} scale={[1.3, 1, 1.8]} castShadow>
        <coneGeometry args={[1.8, 2.3, 4]} />
        <meshStandardMaterial color="#d26a2f" roughness={0.8} flatShading />
      </mesh>
      <mesh position={[-1.8, 0.55, 0.62]} rotation={[0, 0, 0]}>
        <planeGeometry args={[0.7, 1.1]} />
        <meshStandardMaterial color="#3a1f12" side={THREE.DoubleSide} />
      </mesh>
      {/* campfire */}
      <group position={[1.6, 0, 0.6]}>
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => {
          const a = (i / 8) * Math.PI * 2
          return (
            <mesh key={i} position={[Math.cos(a) * 0.7, 0.12, Math.sin(a) * 0.7]} castShadow>
              <dodecahedronGeometry args={[0.2, 0]} />
              <meshStandardMaterial color="#77736b" flatShading />
            </mesh>
          )
        })}
        {[0, 1, 2].map((i) => (
          <mesh key={i} position={[0, 0.18, 0]} rotation={[Math.PI / 2, 0, (i / 3) * Math.PI]}>
            <cylinderGeometry args={[0.07, 0.07, 0.9, 6]} />
            <meshStandardMaterial {...woodDark} />
          </mesh>
        ))}
        <mesh ref={flame} position={[0, 0.55, 0]}>
          <coneGeometry args={[0.28, 0.8, 7]} />
          <meshStandardMaterial color="#ffb13b" emissive="#ff7a18" emissiveIntensity={3} transparent opacity={0.92} />
        </mesh>
        <pointLight ref={light} position={[0, 1.1, 0]} color="#ff9a3c" distance={10} decay={2} intensity={6} />
      </group>
      <PhotoFrame src={lanternNight} w={1.1} position={[-4.1, 1.75, 0.9]} rotation={[-0.08, 0.55, 0]} stand={0.9} />
      {/* logs to sit on */}
      {[[-0.2, 2.2, 0.3], [3.2, 0.2, 1.4]].map(([x, z, r]) => (
        <mesh key={x} position={[x, 0.2, z]} rotation={[0, r, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.2, 0.2, 1.5, 8]} />
          <meshStandardMaterial {...wood} />
        </mesh>
      ))}
    </group>
  )
}

function DestinationSign() {
  return (
    <group>
      <mesh position={[0, 1.8, 0]} castShadow>
        <cylinderGeometry args={[0.1, 0.12, 3.6, 8]} />
        <meshStandardMaterial {...woodDark} />
      </mesh>
      {[
        [2.9, 0.3, '#8fe388'],
        [2.3, -0.25, '#e9dfc9'],
        [2.6, 0.5, '#e8a33d'],
      ].map(([y, rot, c], i) => (
        <group key={i} position={[0, y, 0]} rotation={[0, rot, 0]}>
          <mesh position={[0.75, 0, 0]} castShadow>
            <boxGeometry args={[1.5, 0.36, 0.08]} />
            <meshStandardMaterial color={c} roughness={0.8} />
          </mesh>
          <mesh position={[1.62, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
            <coneGeometry args={[0.18, 0.26, 3]} />
            <meshStandardMaterial color={c} roughness={0.8} />
          </mesh>
        </group>
      ))}
      {/* mailbox */}
      <group position={[-1.6, 0, 0.4]}>
        <mesh position={[0, 0.6, 0]}>
          <boxGeometry args={[0.1, 1.2, 0.1]} />
          <meshStandardMaterial {...woodDark} />
        </mesh>
        <mesh position={[0, 1.35, 0]} castShadow>
          <boxGeometry args={[0.5, 0.42, 0.75]} />
          <meshStandardMaterial color="#2f6f3e" roughness={0.6} />
        </mesh>
        <mesh position={[0.28, 1.5, 0.15]}>
          <boxGeometry args={[0.04, 0.32, 0.08]} />
          <meshStandardMaterial color="#d23a2a" />
        </mesh>
      </group>
    </group>
  )
}

const MODELS = {
  about: AboutSign,
  education: University,
  skills: TechDisplay,
  projects: Workshop,
  experience: TimelineBoard,
  achievements: Trophy,
  adventures: Campsite,
  contact: DestinationSign,
}

function Checkpoint({ cp, near, mode }) {
  const ring = useRef()
  const label = useRef()
  const Model = MODELS[cp.id]
  useFrame(({ clock }) => {
    const t = clock.elapsedTime
    const active = near === cp.id
    if (ring.current) {
      const s = active ? 1 + Math.sin(t * 4) * 0.05 : 1
      ring.current.scale.set(s, s, 1)
      ring.current.material.opacity = active ? 0.9 : 0.45 + Math.sin(t * 2 + cp.index) * 0.12
    }
    if (label.current) {
      const d = Math.hypot(bike.x - cp.x, bike.z - cp.z)
      label.current.style.opacity = mode !== 'ride' ? '0' : d < 85 ? String(Math.min(1, (85 - d) / 20)) : '0'
      label.current.dataset.active = active ? '1' : '0'
    }
  })
  return (
    <group position={[cp.x, cp.y, cp.z]}>
      <mesh ref={ring} position={[0, 0.06, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[7.2, 7.6, 64]} />
        <meshBasicMaterial color={cp.color} transparent opacity={0.5} depthWrite={false} />
      </mesh>
      <group rotation={[0, cp.rotY, 0]}>
        <Model />
      </group>
      <Html position={[0, 6.4, 0]} center zIndexRange={[10, 0]} style={{ pointerEvents: 'none' }}>
        <div ref={label} className="cp-label" style={{ '--c': cp.color }}>
          <span className="cp-dot" />
          {cp.title}
        </div>
      </Html>
    </group>
  )
}

export default function Checkpoints({ near, mode }) {
  return CHECKPOINTS.map((cp) => <Checkpoint key={cp.id} cp={cp} near={near} mode={mode} />)
}
