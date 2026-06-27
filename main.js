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
  const { composer, resize: ppResize } = initPostProcessing(scene, camera, renderer)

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
      start: 'top 85%',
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

  ScrollTrigger.create({
    trigger: '.sec-checker',
    start: 'top top',
    end: 'bottom top',
    onEnter: () => { decal.visible = true },
    onEnterBack: () => { decal.visible = true },
    onLeaveBack: () => { decal.visible = false },
  })

  ScrollTrigger.create({
    trigger: '.sec-img',
    start: 'top top',
    onEnter: () => { decal.visible = false },
    onLeaveBack: () => { decal.visible = true },
  })

  window.addEventListener('resize', ppResize)

  ScrollTrigger.refresh()

  function animate() {
    composer.render()
  }
  renderer.setAnimationLoop(animate)
}

init()
