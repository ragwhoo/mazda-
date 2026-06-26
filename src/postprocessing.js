import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { SAOPass } from 'three/addons/postprocessing/SAOPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

export function initPostProcessing(scene, camera, renderer) {
  const composer = new EffectComposer(renderer)

  composer.addPass(new RenderPass(scene, camera))

  const saoPass = new SAOPass(scene, camera, false)
  saoPass.params.saoIntensity = 0.008
  saoPass.params.saoBias = 0.8
  saoPass.params.saoScale = 1
  saoPass.params.saoKernelRadius = 1
  saoPass.params.saoBlurRadius = 1
  composer.addPass(saoPass)

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(window.innerWidth, window.innerHeight),
    0.1,
    0.2,
    0.1
  )
  composer.addPass(bloomPass)

  composer.addPass(new OutputPass())

  return { composer }
}
