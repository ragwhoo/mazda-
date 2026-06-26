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
  const { scene, camera, renderer, overlay, revealLight, allLights, lightIntensities, bg, envMap, ground } = createScene(container)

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
    trigger: '.section',
    start: 'top bottom',
    end: 'bottom top',
    onUpdate: (self) => {
      overlay.position.y = -0.5 + self.progress * 15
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
