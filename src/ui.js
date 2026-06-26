import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function initUI() {
  const dots = document.querySelectorAll('.marker-dot')

  const cameras = ['Hero', 'front', '3/4', 'back view', 'top view']

  dots.forEach((dot) => {
    const section = document.querySelector(`.section[data-camera="${cameras[dot.dataset.index]}"]`)
    if (!section) return
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'center top',
      toggleClass: { targets: dot, className: 'active' },
    })
  })
}
