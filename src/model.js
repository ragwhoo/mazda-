import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'

const materialOverrides = {
  mazdaM_CarPaint_Max_018: { color: 0xb30000, metalness: 1, roughness: 1 },
  RIMbbc_Col2: { metalness: 1, roughness: 0.28 },
  wheels_TNRRims_92A18NbBrakeDisc_ForgedDrilled_Material1: { metalness: 1, roughness: 1 },
  BBS_RIMB: { metalness: 1, roughness: 1, color: 0xffffff },
  wheelsMazda_RX7TNR0_1993_CallipersCalliperBadgeA_Material1: { metalness: 0.62 },
  RBM_CarPaint_Trim_CarbonA_Max1: { metalness: 1 },
  wheels_TNRRims_92A18NbTireBlur_Material1: { metalness: 1 },
  Rim_BBS_C1: { metalness: 1, roughness: 0.33 },
  mazdaM_Glass_WindowFront_Low1: { roughness: 0, color: 0x111111, metalness: 0, transparent: true, opacity: 0.45 },
  mazdaM_LightGlassNormal_Red_Low1: { color: 0x80080a, metalness: 0.89 },
  mazdaM_Opaque_PlasticRoughBlack_Max1: { color: 0x272025 },
  Calip_Col: { color: 0xe2070a, metalness: 1 },
  mazdaM_CarPaintNormal_Max1: { color: 0x000000 },
}

export function loadModel(scene) {
  return new Promise((resolve) => {
    const draco = new DRACOLoader()
    draco.setDecoderPath('https://www.gstatic.com/draco/versioned/decoders/1.5.6/')

    const loader = new GLTFLoader()
    loader.setDRACOLoader(draco)

    loader.load('/model.glb', (gltf) => {
      const model = gltf.scene
      model.traverse((child) => {
        if (child.isMesh) {
          child.castShadow = true
          child.receiveShadow = true
          if (child.material) {
            child.material.envMapIntensity = 1
            const name = child.material.name
            const overrides = materialOverrides[name]
            if (overrides) {
              if (overrides.color !== undefined) child.material.color.setHex(overrides.color)
              if (overrides.metalness !== undefined) child.material.metalness = overrides.metalness
              if (overrides.roughness !== undefined) child.material.roughness = overrides.roughness
              if (overrides.transparent !== undefined) child.material.transparent = overrides.transparent
              if (overrides.opacity !== undefined) child.material.opacity = overrides.opacity
            }
          }
        }
      })
      model.scale.set(116.57448169560074, 116.57448169560074, 116.57448169560074)
      model.position.set(0.000167, -0.668958, 0.025243)
      scene.add(model)
      resolve(model)
    })
  })
}
