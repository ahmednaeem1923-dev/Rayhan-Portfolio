import { forwardRef } from 'react'
import * as THREE from 'three'

// A low-poly adventure motorcycle with rider, built from primitives (no model download needed).
const paint = { color: '#b3261e', roughness: 0.35, metalness: 0.4 }
const dark = { color: '#1b1c1e', roughness: 0.7 }
const chrome = { color: '#c9ccd1', roughness: 0.2, metalness: 0.9 }
const jacket = { color: '#6b5444', roughness: 0.9 }
const jeans = { color: '#2b3442', roughness: 0.9 }

function Wheel({ z, wheelRef }) {
  return (
    <group position={[0, 0.36, z]}>
      <group ref={wheelRef}>
        <mesh rotation={[0, Math.PI / 2, 0]} castShadow>
          <torusGeometry args={[0.29, 0.085, 8, 20]} />
          <meshStandardMaterial color="#141414" roughness={0.95} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.21, 0.21, 0.06, 14]} />
          <meshStandardMaterial {...chrome} />
        </mesh>
        <mesh rotation={[0, 0, Math.PI / 2]}>
          <boxGeometry args={[0.03, 0.4, 0.08]} />
          <meshStandardMaterial {...dark} />
        </mesh>
      </group>
    </group>
  )
}

const Motorcycle = forwardRef(function Motorcycle({ leanRef, frontWheel, rearWheel }, ref) {
  return (
    <group ref={ref}>
      <group ref={leanRef}>
        <Wheel z={-0.78} wheelRef={rearWheel} />
        <Wheel z={0.8} wheelRef={frontWheel} />
        {/* swingarm + frame */}
        <mesh position={[0, 0.5, -0.38]} rotation={[0.18, 0, 0]} castShadow>
          <boxGeometry args={[0.16, 0.08, 0.8]} />
          <meshStandardMaterial {...dark} />
        </mesh>
        <mesh position={[0, 0.72, 0.05]} rotation={[-0.25, 0, 0]} castShadow>
          <boxGeometry args={[0.14, 0.1, 1.0]} />
          <meshStandardMaterial {...dark} />
        </mesh>
        {/* engine */}
        <mesh position={[0, 0.5, 0.05]} castShadow>
          <boxGeometry args={[0.36, 0.34, 0.46]} />
          <meshStandardMaterial color="#3a3c40" roughness={0.5} metalness={0.6} />
        </mesh>
        {/* tank */}
        <mesh position={[0, 0.9, 0.22]} rotation={[-0.12, 0, 0]} castShadow>
          <boxGeometry args={[0.38, 0.26, 0.56]} />
          <meshStandardMaterial {...paint} />
        </mesh>
        {/* seat + tail */}
        <mesh position={[0, 0.88, -0.32]} castShadow>
          <boxGeometry args={[0.3, 0.1, 0.62]} />
          <meshStandardMaterial {...dark} />
        </mesh>
        <mesh position={[0, 0.86, -0.72]} rotation={[0.2, 0, 0]} castShadow>
          <boxGeometry args={[0.24, 0.1, 0.32]} />
          <meshStandardMaterial {...paint} />
        </mesh>
        <mesh position={[0, 0.86, -0.9]}>
          <boxGeometry args={[0.16, 0.06, 0.03]} />
          <meshStandardMaterial color="#ff2a1a" emissive="#ff2a1a" emissiveIntensity={2} />
        </mesh>
        {/* exhaust */}
        <mesh position={[0.22, 0.46, -0.45]} rotation={[Math.PI / 2 - 0.15, 0, 0]} castShadow>
          <cylinderGeometry args={[0.055, 0.065, 0.75, 10]} />
          <meshStandardMaterial {...chrome} />
        </mesh>
        {/* front fork */}
        {[-0.11, 0.11].map((x) => (
          <mesh key={x} position={[x, 0.72, 0.66]} rotation={[-0.42, 0, 0]} castShadow>
            <cylinderGeometry args={[0.03, 0.03, 0.85, 8]} />
            <meshStandardMaterial {...chrome} />
          </mesh>
        ))}
        {/* front fender + headlight + bars */}
        <mesh position={[0, 0.74, 0.84]} rotation={[-0.4, 0, 0]}>
          <boxGeometry args={[0.18, 0.04, 0.4]} />
          <meshStandardMaterial {...paint} />
        </mesh>
        <mesh position={[0, 1.08, 0.58]} rotation={[-0.35, 0, 0]} castShadow>
          <boxGeometry args={[0.34, 0.28, 0.12]} />
          <meshStandardMaterial {...paint} />
        </mesh>
        <mesh position={[0, 1.06, 0.66]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.09, 0.09, 0.04, 14]} />
          <meshStandardMaterial color="#fff6d8" emissive="#ffe8a8" emissiveIntensity={2.5} />
        </mesh>
        <mesh position={[0, 1.18, 0.44]} rotation={[0, 0, Math.PI / 2]} castShadow>
          <cylinderGeometry args={[0.022, 0.022, 0.72, 8]} />
          <meshStandardMaterial {...dark} />
        </mesh>

        {/* rider */}
        <group position={[0, 0.9, -0.28]}>
          {/* legs */}
          {[-0.16, 0.16].map((x) => (
            <group key={x}>
              <mesh position={[x, 0.08, 0.2]} rotation={[1.35, 0, 0]} castShadow>
                <capsuleGeometry args={[0.075, 0.36, 4, 8]} />
                <meshStandardMaterial {...jeans} />
              </mesh>
              <mesh position={[x * 1.15, -0.22, 0.42]} rotation={[0.25, 0, 0]} castShadow>
                <capsuleGeometry args={[0.065, 0.36, 4, 8]} />
                <meshStandardMaterial {...jeans} />
              </mesh>
              <mesh position={[x * 1.2, -0.46, 0.5]}>
                <boxGeometry args={[0.11, 0.1, 0.24]} />
                <meshStandardMaterial {...dark} />
              </mesh>
            </group>
          ))}
          {/* torso, leaning forward */}
          <mesh position={[0, 0.42, 0.18]} rotation={[0.55, 0, 0]} castShadow>
            <capsuleGeometry args={[0.19, 0.42, 4, 10]} />
            <meshStandardMaterial {...jacket} />
          </mesh>
          {/* arms to the bars */}
          {[-1, 1].map((s) => (
            <mesh key={s} position={[s * 0.27, 0.48, 0.48]} rotation={[1.05, 0, s * -0.18]} castShadow>
              <capsuleGeometry args={[0.06, 0.48, 4, 8]} />
              <meshStandardMaterial {...jacket} />
            </mesh>
          ))}
          {/* helmet */}
          <mesh position={[0, 0.86, 0.42]} castShadow>
            <sphereGeometry args={[0.17, 16, 12]} />
            <meshStandardMaterial color="#e8a33d" roughness={0.3} metalness={0.2} />
          </mesh>
          <mesh position={[0, 0.85, 0.52]} rotation={[0.1, 0, 0]}>
            <sphereGeometry args={[0.13, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2.4]} />
            <meshStandardMaterial color="#121418" roughness={0.1} metalness={0.6} side={THREE.DoubleSide} />
          </mesh>
        </group>
      </group>
    </group>
  )
})

export default Motorcycle
