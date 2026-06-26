import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getCameraPosition, lerpCamera } from './camera'

gsap.registerPlugin(ScrollTrigger)

export function initScroll(camera) {
  const sections = document.querySelectorAll('.section')
  let currentIndex = 0
  let fromPos = null
  let fromTarget = null

  sections.forEach((section, i) => {
    const cam = getCameraPosition(i)
    if (!cam) return

    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onEnter: () => {
        const prev = getCameraPosition(Math.max(0, i - 1))
        fromPos = prev ? prev.position : cam.position
        fromTarget = prev ? prev.target : cam.target
        currentIndex = i
      },
      onEnterBack: () => {
        const next = getCameraPosition(Math.min(sections.length - 1, i + 1))
        fromPos = next ? next.position : cam.position
        fromTarget = next ? next.target : cam.target
        currentIndex = i
      },
      onUpdate: (self) => {
        const toCam = getCameraPosition(currentIndex)
        if (!fromPos || !toCam) return
        const t = self.direction === -1 ? 1 - self.progress : self.progress
        lerpCamera(camera, fromPos, fromTarget, toCam.position, toCam.target, t)
      }
    })
  })
}
