import * as THREE from 'three'
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js'
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js'


import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js'
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js'
import { FilmPass } from 'three/addons/postprocessing/FilmPass.js'
import { SMAAPass } from 'three/addons/postprocessing/SMAAPass.js'
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js'

const FinalShader = {
  name: 'FinalShader',
  uniforms: {
    tDiffuse: { value: null },
    caOffset: { value: 0.002 },
    vigDarkness: { value: 0.55 },
    vigOffset: { value: 0.45 },
    sharpAmount: { value: 0.4 },
    temperature: { value: 0.0 },
    tint: { value: 0.0 },
    saturation: { value: 1.0 },
    contrast: { value: 1.0 },
    texelSize: { value: new THREE.Vector2(1 / 1920, 1 / 1080) },
  },
  vertexShader: `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: `
    uniform sampler2D tDiffuse;
    uniform float caOffset;
    uniform float vigDarkness;
    uniform float vigOffset;
    uniform float sharpAmount;
    uniform float temperature;
    uniform float tint;
    uniform float saturation;
    uniform float contrast;
    uniform vec2 texelSize;
    varying vec2 vUv;

    void main() {
      vec4 c = texture2D(tDiffuse, vUv);

      // Chromatic aberration
      vec2 dir = vUv - 0.5;
      float d = length(dir);
      vec2 n = dir / max(d, 0.001);
      float r = texture2D(tDiffuse, vUv + n * caOffset * d).r;
      float b = texture2D(tDiffuse, vUv - n * caOffset * d).b;
      c.r = r;
      c.b = b;

      // Sharpness (unsharp mask, 3x3 laplacian-like)
      vec4 blur = (
        texture2D(tDiffuse, vUv + vec2(-texelSize.x, -texelSize.y)) +
        texture2D(tDiffuse, vUv + vec2( texelSize.x, -texelSize.y)) +
        texture2D(tDiffuse, vUv + vec2(-texelSize.x,  texelSize.y)) +
        texture2D(tDiffuse, vUv + vec2( texelSize.x,  texelSize.y))
      ) * 0.25;
      c.rgb = c.rgb + (c.rgb - blur.rgb) * sharpAmount;

      // Vignette
      float v = 1.0 - dot(vUv - 0.5, vUv - 0.5);
      v = smoothstep(0.0, vigOffset, v);
      c.rgb *= 1.0 - vigDarkness + v * vigDarkness;

      // Color balance
      float l = dot(c.rgb, vec3(0.2126, 0.7152, 0.0722));
      vec3 sat = mix(vec3(l), c.rgb, saturation);
      vec3 ctn = (sat - 0.5) * contrast + 0.5;
      ctn.r += temperature * 0.05;
      ctn.b -= temperature * 0.05;
      ctn.g += tint * 0.05;
      c.rgb = clamp(ctn, 0.0, 1.0);

      gl_FragColor = c;
    }
  `,
}

export function initPostProcessing(scene, camera, renderer) {
  const composer = new EffectComposer(renderer)

  composer.addPass(new RenderPass(scene, camera))

  const hw = Math.floor(window.innerWidth / 2)
  const hh = Math.floor(window.innerHeight / 2)

  const bloomPass = new UnrealBloomPass(
    new THREE.Vector2(hw, hh),
    0.1,
    0.2,
    0.1
  )
  composer.addPass(bloomPass)

  const filmPass = new FilmPass(0.3, false)
  composer.addPass(filmPass)

  const finalPass = new ShaderPass(FinalShader)
  composer.addPass(finalPass)

  const smaaPass = new SMAAPass(hw, hh)
  composer.addPass(smaaPass)

  composer.addPass(new OutputPass())

  const resize = () => {
    const w = window.innerWidth
    const h = window.innerHeight
    const hw2 = Math.floor(w / 2)
    const hh2 = Math.floor(h / 2)

    bloomPass.resolution.set(hw2, hh2)
    smaaPass.setSize(hw2, hh2)
    finalPass.uniforms.texelSize.value.set(1 / w, 1 / h)
    composer.setSize(w, h)
  }

  return { composer, resize }
}
