import * as THREE from 'three'
import positions from './positions.json'

const sectionOrder = ['Hero', 'front', '3/4', 'back view', 'top view', 'top view', 'top view', 'top view', 'top view', 'top view', 'back view']

export function getCameraPosition(sectionIndex) {
  const key = sectionOrder[sectionIndex]
  if (!key) return null
  return positions[key]
}

export function lerpCamera(camera, fromPos, fromTarget, toPos, toTarget, t) {
  const p = Math.min(1, Math.max(0, t))
  const smooth = p * p * (3 - 2 * p)
  camera.position.lerpVectors(
    new THREE.Vector3(...fromPos),
    new THREE.Vector3(...toPos),
    smooth
  )
  camera.lookAt(
    ...toTarget.map((v, i) => v * smooth + fromTarget[i] * (1 - smooth))
  )
}
