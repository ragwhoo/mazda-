import './style.css'
import { createScene } from './src/scene'
import { loadModel } from './src/model'
import { initScroll } from './src/scroll'
import { initUI } from './src/ui'
import { initPostProcessing } from './src/postprocessing'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'

gsap.registerPlugin(ScrollTrigger)

const lenis = new Lenis({
  duration: 1.2,
  easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
  smoothWheel: true,
})
lenis.on('scroll', ScrollTrigger.update)

gsap.ticker.add((time) => {
  lenis.raf(time * 1000)
})
gsap.ticker.lagSmoothing(0)

async function init() {
  const container = document.getElementById('canvas-container')
  const { scene, camera, renderer, overlay, decal, revealLight, allLights, lightIntensities, bg, envMap, ground } = createScene(container)

  await loadModel(scene)

  initScroll(camera)
  initUI()
  const { composer } = initPostProcessing(scene, camera, renderer)

  // Set final state immediately
  scene.environment = envMap
  ground.visible = true
  revealLight.intensity = 0
  bg.setRGB(0xf0/0xff, 0xf0/0xff, 0xf0/0xff)
  allLights.forEach((light, i) => {
    light.intensity = lightIntensities[i]
  })

  ScrollTrigger.create({
    trigger: '.section[data-camera="Hero"]',
    start: 'top top',
    end: 'bottom top',
    onUpdate: (self) => {
      overlay.position.y = self.progress * 10
    },
  })

  document.querySelectorAll('.spec-val[data-target]').forEach(el => {
    const target = parseFloat(el.dataset.target)
    const isDecimal = target % 1 !== 0
    let tween = null
    ScrollTrigger.create({
      trigger: el.closest('.section'),
      start: 'top 80%',
      onEnter: () => {
        if (tween) tween.kill()
        el.textContent = isDecimal ? '0.0' : '0'
        const obj = { v: 0 }
        tween = gsap.to(obj, {
          v: target, duration: 2, ease: 'power3.out',
          onUpdate: () => {
            el.textContent = isDecimal ? obj.v.toFixed(1) : Math.round(obj.v)
          },
        })
      },
    })
  })

  const DECAL_BASE_Y = 1.2
  let revealTween = null
  let hideTween = null

  ScrollTrigger.create({
    trigger: '.sec-checker',
    start: 'top bottom',
    end: 'bottom top',
    onEnter: () => {
      decal.visible = true
      if (hideTween) hideTween.kill()
      revealTween = gsap.to(decal.position, {
        y: DECAL_BASE_Y, duration: 1.2, ease: 'power3.out',
        overwrite: true,
      })
    },
    onLeave: () => { decal.position.y = DECAL_BASE_Y },
    onEnterBack: () => {
      decal.visible = true
      decal.position.y = DECAL_BASE_Y + 2.5
      if (hideTween) hideTween.kill()
      revealTween = gsap.to(decal.position, {
        y: DECAL_BASE_Y, duration: 0.8, ease: 'power3.out',
        overwrite: true,
      })
    },
  })

  ScrollTrigger.create({
    trigger: '.sec-img',
    start: 'top bottom',
    end: 'top top',
    onEnter: () => {
      if (revealTween) revealTween.kill()
      decal.position.y = DECAL_BASE_Y
      hideTween = gsap.to(decal.position, {
        y: DECAL_BASE_Y + 4.5, duration: 0.6, ease: 'power2.in',
        overwrite: true,
        onComplete: () => { decal.visible = false },
      })
    },
  })

  ScrollTrigger.refresh()

  function animate() {
    requestAnimationFrame(animate)
    composer.render()
  }
  animate()
}

init()
