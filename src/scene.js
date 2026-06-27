import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'

export function createScene(container) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x000000)

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100)
  camera.position.set(4.5947542995343795, 0.13670277251228938, -0.1421784125665386)
  camera.lookAt(0, 0, 0)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 0.5
  renderer.outputColorSpace = THREE.SRGBColorSpace
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  container.appendChild(renderer.domElement)

  const ambient = new THREE.AmbientLight(0xffffff, 0)
  scene.add(ambient)

  const hemi = new THREE.HemisphereLight(0x87d1eb, 0x362d24, 0)
  scene.add(hemi)

  const lgt8 = new THREE.DirectionalLight(0xffffff, 0)
  lgt8.position.set(3.472, 5.914, 3.444)
  lgt8.castShadow = true
  lgt8.shadow.mapSize.width = 2048
  lgt8.shadow.mapSize.height = 2048
  lgt8.shadow.camera.near = 0.1
  lgt8.shadow.camera.far = 20
  lgt8.shadow.camera.left = -8
  lgt8.shadow.camera.right = 8
  lgt8.shadow.camera.top = 8
  lgt8.shadow.camera.bottom = -8
  lgt8.shadow.bias = -0.0005
  scene.add(lgt8)
  scene.add(lgt8.target)

  const lgt9 = new THREE.DirectionalLight(0xffffff, 0)
  lgt9.position.set(-1.165, 2.127, 0.249)
  scene.add(lgt9)

  const lgt10 = new THREE.DirectionalLight(0xffffff, 0)
  lgt10.position.set(3.569, -0.953, -0.115)
  scene.add(lgt10)

  const lgt13 = new THREE.DirectionalLight(0xffffff, 0)
  lgt13.position.set(0.051, 2.911, -5.296)
  scene.add(lgt13)

  const ground = new THREE.Mesh(
    new THREE.PlaneGeometry(20, 20),
    new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 1, metalness: 0 })
  )
  ground.rotation.x = -Math.PI / 2
  ground.position.y = -0.65
  ground.receiveShadow = true
  scene.add(ground)

  const pmrem = new THREE.PMREMGenerator(renderer)
  const envMap = pmrem.fromScene(new RoomEnvironment(), 0.04).texture
  pmrem.dispose()

  const revealLight = new THREE.SpotLight(0xffffff, 200, 30, Math.PI / 5, 0.6, 1)
  revealLight.position.set(-3, 3, 5)
  revealLight.target.position.set(0, -0.4, 0)
  scene.add(revealLight)
  scene.add(revealLight.target)

  const overlayTex = new THREE.TextureLoader().load('/overlay.png')
  const overlay = new THREE.Sprite(
    new THREE.SpriteMaterial({
      map: overlayTex,
      transparent: true,
      depthWrite: false,
    })
  )
  overlay.position.set(-5, 0, 0)
  overlay.scale.set(14, 10, 1)
  scene.add(overlay)
  ground.visible = false

  const decalTex = new THREE.TextureLoader().load('/gemini.png')
  const decal = new THREE.Mesh(
    new THREE.PlaneGeometry(8, 4.5),
    new THREE.MeshBasicMaterial({
      map: decalTex,
      transparent: true,
      depthWrite: false,
      opacity: 1,
    })
  )
  decal.position.set(0, 1.2, -0.2)
  decal.rotation.x = -Math.PI / 2
  decal.rotation.z = Math.PI
  decal.visible = false
  scene.add(decal)

  const allLights = [ambient, hemi, lgt8, lgt9, lgt10, lgt13]
  const lightIntensities = [0.2, 0.25, 2.5, 0.5, 0.3, 0.5]

  const resize = () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
  }
  window.addEventListener('resize', resize)

  return { scene, camera, renderer, overlay, decal, revealLight, allLights, lightIntensities, bg: scene.background, envMap, ground, resize }
}
