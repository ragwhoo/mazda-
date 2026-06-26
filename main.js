import './style.css'
import { createScene } from './src/scene'
import { loadModel } from './src/model'
import { initScroll } from './src/scroll'
import { initUI } from './src/ui'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

async function init() {
  const container = document.getElementById('canvas-container')
  const { scene, camera, renderer } = createScene(container)

  await loadModel(scene)

  initScroll(camera)
  initUI()

  function animate() {
    requestAnimationFrame(animate)
    renderer.render(scene, camera)
  }
  animate()
}

init()
