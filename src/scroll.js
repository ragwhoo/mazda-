import { gsap } from 'gsap'
import { getCameraPosition, lerpCamera } from './camera'

export function initScroll(camera) {
  const sections = document.querySelectorAll('.section')
  const totalSections = sections.length

  const state = { progress: 0 }
  let tween = null

  function updateCamera() {
    const pos = state.progress * (totalSections - 1)
    const idx = Math.floor(pos)
    const t = pos - idx
    const fromIdx = Math.max(0, idx)
    const toIdx = Math.min(idx + 1, totalSections - 1)
    const fromCam = getCameraPosition(fromIdx)
    const toCam = getCameraPosition(toIdx)
    if (fromCam && toCam) {
      lerpCamera(camera, fromCam.position, fromCam.target, toCam.position, toCam.target, t)
    }
  }

  const OFFSET = 0.12

  window.addEventListener('scroll', () => {
    const docHeight = document.body.scrollHeight - window.innerHeight
    if (docHeight <= 0) return
    const raw = Math.min(1, Math.max(0, window.scrollY / docHeight))
    const target = raw <= OFFSET ? 0 : (raw - OFFSET) / (1 - OFFSET)
    if (tween) tween.kill()
    tween = gsap.to(state, {
      progress: target,
      duration: 0.6,
      ease: 'power2.out',
      overwrite: true,
      onUpdate: updateCamera,
    })
  }, { passive: true })

  gsap.ticker.add(updateCamera)
}
