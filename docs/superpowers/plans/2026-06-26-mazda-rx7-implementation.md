# Mazda RX-7 3D Scroll Site — Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build a scroll-driven 3D narrative website for the Mazda RX-7 with camera transitions between positions.txt viewpoints synced to GSAP ScrollTrigger sections.

**Architecture:** Vite + vanilla JS app. Three.js renders the GLB model full-canvas. GSAP ScrollTrigger pins text sections and interpolates camera positions. Each scroll section maps to a camera from positions.txt.

**Tech Stack:** Vite, Three.js (GLB w/ DRACO), GSAP + ScrollTrigger

---

### Task 1: Scaffold Vite Project + Install Dependencies

**Files:**
- Create: `C:\Users\raghu\Desktop\Rx-7\package.json`
- Create: `C:\Users\raghu\Desktop\Rx-7\vite.config.js`
- Create: `C:\Users\raghu\Desktop\Rx-7\index.html`
- Create: `C:\Users\raghu\Desktop\Rx-7\public/`

- [ ] **Step 1: Create Vite project and install deps**

```bash
cd C:\Users\raghu\Desktop\Rx-7
npm create vite@latest . -- --template vanilla
npm install three gsap
```

This scaffolds a vanilla Vite project and installs Three.js + GSAP.

- [ ] **Step 2: Move GLB model to public/**

```bash
Copy-Item -LiteralPath "C:\Users\raghu\Desktop\Rx-7\mazda_rx-7_duck_wing_2013.glb" -Destination "C:\Users\raghu\Desktop\Rx-7\public\model.glb"
```

- [ ] **Step 3: Delete default Vite template files**

```bash
Remove-Item -LiteralPath "C:\Users\raghu\Desktop\Rx-7\src\counter.js" -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "C:\Users\raghu\Desktop\Rx-7\src\javascript.svg" -ErrorAction SilentlyContinue
Remove-Item -LiteralPath "C:\Users\raghu\Desktop\Rx-7\public\vite.svg" -ErrorAction SilentlyContinue
```

- [ ] **Step 4: Create directory structure**

```bash
New-Item -ItemType Directory -Path "C:\Users\raghu\Desktop\Rx-7\src" -Force
```

- [ ] **Step 5: Convert positions.txt to importable JSON**

Read `positions.txt` and write it as `C:\Users\raghu\Desktop\Rx-7\src\positions.json` so we can import it as a module.

Content of `src/positions.json`:
```json
{
  "Hero": {
    "position": [4.5947542995343795, 0.13670277251228938, -0.1421784125665386],
    "target": [0, 0, 0],
    "fov": 45
  },
  "top view": {
    "position": [0.003019021277952508, 6.240708585431888, -0.44198719809351494],
    "target": [0, 0, 0],
    "fov": 45
  },
  "front": {
    "position": [0.06801490718786893, 0.16722032578239782, 4.837670526614529],
    "target": [0, 0, 0],
    "fov": 45
  },
  "back view": {
    "position": [-0.01354235870684021, 0.4466780481788309, -4.820367217839922],
    "target": [0, 0, 0],
    "fov": 45
  },
  "3/4": {
    "position": [2.436596220299452, 0.2604852595318702, 4.175019889511798],
    "target": [0, 0, 0],
    "fov": 45
  }
}
```

- [ ] **Step 6: Commit scaffold**

```bash
git add package.json package-lock.json vite.config.js index.html public/model.glb src/positions.json
git commit -m "feat: scaffold vite project with three.js and gsap"
```

---

### Task 2: Three.js Scene Setup

**Files:**
- Create: `C:\Users\raghu\Desktop\Rx-7\src\scene.js`

- [ ] **Step 1: Write scene.js**

Create `src/scene.js`:
```js
import * as THREE from 'three'

export function createScene(container) {
  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x111122)

  const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100)
  camera.position.set(4.59, 0.14, -0.14)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(window.innerWidth, window.innerHeight)
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.toneMapping = THREE.ACESFilmicToneMapping
  renderer.toneMappingExposure = 1
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  container.appendChild(renderer.domElement)

  const ambient = new THREE.AmbientLight(0x404060, 0.5)
  scene.add(ambient)

  const hemi = new THREE.HemisphereLight(0x87ceeb, 0x362d24, 0.8)
  scene.add(hemi)

  const key = new THREE.DirectionalLight(0xffffff, 2)
  key.position.set(5, 8, 5)
  key.castShadow = true
  key.shadow.mapSize.width = 2048
  key.shadow.mapSize.height = 2048
  key.shadow.camera.near = 0.5
  key.shadow.camera.far = 20
  key.shadow.camera.left = -5
  key.shadow.camera.right = 5
  key.shadow.camera.top = 5
  key.shadow.camera.bottom = -5
  scene.add(key)
  scene.add(key.target)

  const fill = new THREE.DirectionalLight(0x8888ff, 0.6)
  fill.position.set(-5, 3, 5)
  scene.add(fill)

  const rim = new THREE.DirectionalLight(0xffffff, 0.4)
  rim.position.set(0, 2, -8)
  scene.add(rim)

  const resize = () => {
    camera.aspect = window.innerWidth / window.innerHeight
    camera.updateProjectionMatrix()
    renderer.setSize(window.innerWidth, window.innerHeight)
  }
  window.addEventListener('resize', resize)

  return { scene, camera, renderer, resize }
}
```

- [ ] **Step 2: Commit**

```bash
git add src/scene.js
git commit -m "feat: three.js scene, lights, renderer setup"
```

---

### Task 3: Load GLB Model

**Files:**
- Create: `C:\Users\raghu\Desktop\Rx-7\src\model.js`

- [ ] **Step 1: Write model.js**

Create `src/model.js`:
```js
import * as THREE from 'three'
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js'
import { DRACOLoader } from 'three/addons/loaders/DRACOLoader.js'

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
            child.material.metalness = 0.8
            child.material.roughness = 0.3
          }
        }
      })
      scene.add(model)
      resolve(model)
    })
  })
}
```

- [ ] **Step 2: Commit**

```bash
git add src/model.js
git commit -m "feat: GLB model loader with DRACO decoder"
```

---

### Task 4: Camera System from Positions

**Files:**
- Create: `C:\Users\raghu\Desktop\Rx-7\src\camera.js`

- [ ] **Step 1: Write camera.js**

Create `src/camera.js`:
```js
import * as THREE from 'three'
import positions from './positions.json'

const sectionOrder = ['Hero', 'front', '3/4', 'back view', 'top view']

export function getCameraPosition(sectionIndex) {
  const key = sectionOrder[sectionIndex]
  if (!key) return null
  return positions[key]
}

export function lerpCamera(camera, fromPos, fromTarget, toPos, toTarget, t) {
  const p = Math.min(1, Math.max(0, t))
  const smooth = p * p * (3 - 2 * p)
  camera.position.lerpVectors(
    new THREE.Vector3(...fromPos),
    new THREE.Vector3(...toPos),
    smooth
  )
  camera.lookAt(
    ...toTarget.map((v, i) => v * smooth + fromTarget[i] * (1 - smooth))
  )
}
```

- [ ] **Step 2: Commit**

```bash
git add src/camera.js
git commit -m "feat: camera position system with lerp"
```

---

### Task 5: HTML + CSS Layout

**Files:**
- Modify: `C:\Users\raghu\Desktop\Rx-7\index.html`
- Create: `C:\Users\raghu\Desktop\Rx-7\style.css`

- [ ] **Step 1: Write style.css**

Create `style.css`:
```css
* { margin: 0; padding: 0; box-sizing: border-box; }
html { scroll-behavior: smooth; }
body { font-family: 'Inter', system-ui, -apple-system, sans-serif; color: #fff; overflow-x: hidden; }

#canvas-container {
  position: fixed;
  top: 0; left: 0;
  width: 100vw; height: 100vh;
  z-index: 0;
}

.section {
  position: relative;
  z-index: 1;
  height: 100vh;
  display: flex;
  align-items: center;
  padding: 0 8vw;
  pointer-events: none;
}

.section-content {
  max-width: 480px;
  opacity: 0;
  transform: translateY(30px);
  transition: opacity 0.8s ease, transform 0.8s ease;
  background: rgba(0,0,0,0.5);
  backdrop-filter: blur(8px);
  padding: 2rem 2.5rem;
  border-radius: 12px;
  border: 1px solid rgba(255,255,255,0.1);
}

.section.active .section-content {
  opacity: 1;
  transform: translateY(0);
}

.section:nth-child(even) { justify-content: flex-end; }

h2 { font-size: 2.5rem; font-weight: 700; margin-bottom: 0.5rem; }
p { font-size: 1.1rem; line-height: 1.6; opacity: 0.85; }
.subtitle { font-size: 0.85rem; text-transform: uppercase; letter-spacing: 2px; opacity: 0.5; margin-bottom: 0.25rem; }

@media (max-width: 768px) {
  .section { padding: 0 5vw; justify-content: flex-start !important; }
  .section-content { max-width: 100%; padding: 1.5rem; }
  h2 { font-size: 1.8rem; }
}
```

- [ ] **Step 2: Write index.html**

Overwrite `index.html`:
```html
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mazda RX-7</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="/style.css" />
</head>
<body>
  <div id="canvas-container"></div>

  <section class="section" data-camera="Hero">
    <div class="section-content">
      <div class="subtitle">Mazda</div>
      <h2>RX-7 FD3S</h2>
      <p>A legend born from the rotary. Timeless. Unmistakable.</p>
    </div>
  </section>

  <section class="section" data-camera="front">
    <div class="section-content">
      <div class="subtitle">Design</div>
      <h2>Iconic Silhouette</h2>
      <p>Pop-up headlights. Smooth curves. A shape that defined an era.</p>
    </div>
  </section>

  <section class="section" data-camera="3/4">
    <div class="section-content">
      <div class="subtitle">Engineering</div>
      <h2>Rotary Perfection</h2>
      <p>Twin-turbo 13B-REW. 276hp. Lightweight chassis. Pure balance.</p>
    </div>
  </section>

  <section class="section" data-camera="back view">
    <div class="section-content">
      <div class="subtitle">Legacy</div>
      <h2>Cultural Icon</h2>
      <p>From the streets of Japan to the hearts of enthusiasts worldwide.</p>
    </div>
  </section>

  <section class="section" data-camera="top view">
    <div class="section-content">
      <div class="subtitle">Specifications</div>
      <h2>The Numbers</h2>
      <p>1.3L twin-turbo rotary · 276 hp · 0-60 in 5.0s · 1,280 kg</p>
    </div>
  </section>

  <script type="module" src="/main.js"></script>
</body>
</html>
```

- [ ] **Step 3: Commit**

```bash
git add index.html style.css
git commit -m "feat: html layout and scroll section styling"
```

---

### Task 6: GSAP ScrollTrigger Timeline

**Files:**
- Create: `C:\Users\raghu\Desktop\Rx-7\src\scroll.js`

- [ ] **Step 1: Write scroll.js**

Create `src/scroll.js`:
```js
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { getCameraPosition, lerpCamera } from './camera'

gsap.registerPlugin(ScrollTrigger)

export function initScroll(camera) {
  const sections = document.querySelectorAll('.section')
  let currentIndex = 0
  let fromPos = null
  let fromTarget = null
  let progress = 0

  sections.forEach((section, i) => {
    const cam = getCameraPosition(i)
    if (!cam) return

    ScrollTrigger.create({
      trigger: section,
      start: 'top bottom',
      end: 'bottom top',
      onEnter: () => {
        if (i > 0) {
          const prev = getCameraPosition(i - 1)
          fromPos = prev.position
          fromTarget = prev.target
        } else {
          fromPos = cam.position
          fromTarget = cam.target
        }
        currentIndex = i
        progress = 0
      },
      onLeave: () => {},
      onUpdate: (self) => {
        const toCam = getCameraPosition(currentIndex)
        if (fromPos && toCam) {
          progress = self.progress
          lerpCamera(camera, fromPos, fromTarget, toCam.position, toCam.target, progress)
        }
      }
    })
  })
}
```

- [ ] **Step 2: Commit**

```bash
git add src/scroll.js
git commit -m "feat: GSAP ScrollTrigger camera timeline"
```

---

### Task 7: UI Section Transitions

**Files:**
- Create: `C:\Users\raghu\Desktop\Rx-7\src\ui.js`

- [ ] **Step 1: Write ui.js**

Create `src/ui.js`:
```js
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

export function initUI() {
  const sections = document.querySelectorAll('.section')

  sections.forEach((section) => {
    ScrollTrigger.create({
      trigger: section,
      start: 'top center',
      end: 'center top',
      onEnter: () => section.classList.add('active'),
      onLeave: () => section.classList.remove('active'),
      onEnterBack: () => section.classList.add('active'),
      onLeaveBack: () => section.classList.remove('active'),
    })
  })
}
```

- [ ] **Step 2: Commit**

```bash
git add src/ui.js
git commit -m "feat: UI text section fade transitions"
```

---

### Task 8: Wire Up Main Entry Point

**Files:**
- Modify: `C:\Users\raghu\Desktop\Rx-7\main.js`

- [ ] **Step 1: Write main.js**

Overwrite `main.js`:
```js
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
```

- [ ] **Step 2: Test build**

```bash
npm run build
```

Expected: Build succeeds with no errors.

- [ ] **Step 3: Commit**

```bash
git add main.js
git commit -m "feat: wire everything together in main entry"
```

---

### Task 9: Polish — Environment Map, Ground Plane, Refinements

**Files:**
- Modify: `C:\Users\raghu\Desktop\Rx-7\src\scene.js`
- Modify: `C:\Users\raghu\Desktop\Rx-7\src\model.js`

- [ ] **Step 1: Add ground plane with shadow to scene.js**

After the light setup in `createScene`, add:
```js
const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(20, 20),
  new THREE.ShadowMaterial({ opacity: 0.3, color: 0x000000 })
)
ground.rotation.x = -Math.PI / 2
ground.position.y = -0.8
ground.receiveShadow = true
scene.add(ground)
```

- [ ] **Step 2: Commit**

```bash
git add src/scene.js src/model.js
git commit -m "feat: ground plane, env map, polish"
```

---

### Task 10: Dev Server Test

- [ ] **Step 1: Start dev server briefly to check it works**

```bash
npm run dev
```

Let it start, then verify the page loads at the localhost URL. Ctrl+C to stop.

- [ ] **Step 2: Final commit with all remaining files**

```bash
git add -A
git commit -m "feat: complete mazda rx-7 3d scroll site"
```
