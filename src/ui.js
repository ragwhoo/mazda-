import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function initUI() {
  const dots = document.querySelectorAll('.marker-dot')
  const allSections = document.querySelectorAll('.section')

  dots.forEach((dot) => {
    const idx = parseInt(dot.dataset.index)
    const section = allSections[idx]
    if (!section) return
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'center top',
      toggleClass: { targets: dot, className: 'active' },
    })
  })
}
