// Shared mutable state read inside the render loop (kept out of React to avoid re-renders).
import { START } from './track'

export const input = { forward: false, back: false, left: false, right: false }

export const bike = {
  x: START.x,
  z: START.z,
  y: START.y,
  heading: START.heading,
  speed: 0,
  lean: 0,
  pitch: 0,
  wheel: 0,
}

export function resetBike() {
  Object.assign(bike, { x: START.x, z: START.z, y: START.y, heading: START.heading, speed: 0, lean: 0, pitch: 0 })
}

// handy for testing in the browser console: open the site with #debug
if (typeof window !== 'undefined' && window.location.hash === '#debug') window.__bike = bike
