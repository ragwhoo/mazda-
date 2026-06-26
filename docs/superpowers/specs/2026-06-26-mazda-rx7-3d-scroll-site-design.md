# Mazda RX-7 3D Scroll Narrative Website

## Purpose
A scroll-driven 3D narrative website showcasing the Mazda RX-7. The 3D model sits in a full-canvas Three.js viewport while scrolling triggers smooth camera transitions between predefined positions, accompanied by text sections that fade in/out.

## Stack
- **Build tool:** Vite (fast dev server, ES module bundling)
- **3D engine:** Three.js (GLB model loading, PBR materials, lighting)
- **Scroll + animation:** GSAP with ScrollTrigger (smooth scroll, pinning, camera interpolation)
- **Language:** Vanilla JavaScript (no framework overhead)

## Architecture

```
main.js          — Entry point: init scene, GSAP, scroll mapping
scene.js         — Three.js setup (renderer, scene, lights, background)
model.js         — GLB loader, shadow setup, material adjustments
camera.js        — Camera positions from positions.txt, lerp between them
scroll.js        — GSAP ScrollTrigger timeline mapping sections to cameras
ui.js            — Text section HTML + fade transitions
index.html       — Layout with overlay text sections
style.css        — Typography, text panel styling, responsive
```

## Camera Positions (from `positions.txt`)
| Section | Camera Key | Scroll Position |
|---------|-----------|----------------|
| Hero intro | Hero | 0vh |
| Design story | Front | 100vh |
| Performance | 3/4 | 200vh |
| Legacy | Back View | 300vh |
| Specs close | Top View | 400vh |

Camera smoothly lerps position + lookAt target over ~1s as each section scrolls into view.

## Scene Setup
- **Background:** Dark/atmospheric or gradient (no distracting HDR)
- **Lighting:** 3-point + hemisphere (car needs good reflections)
- **Model:** GLB loaded with DRACO decoder, cast/receive shadows enabled
- **Environment:** Simple PMREM-generated env map for PBR reflections

## Scroll Behavior
- GSAP `ScrollTrigger` pins each text section
- Camera positions interpolated using GSAP timeline with `onUpdate`
- Text panels fade/slide in on section enter
- Full-page smooth scrolling via `scroll-behavior: smooth` or GSAP ScrollTrigger's `smooth` scrolling

## Text Sections (placeholder content)
1. **Hero** — "Mazda RX-7. A legend reborn."
2. **Design** — Rotary-powered. Iconic silhouette. Pop-up headlights.
3. **Performance** — Twin-turbo 13B rotary. Lightweight chassis. Balanced perfection.
4. **Legacy** — From the streets of Japan to the hearts of enthusiasts worldwide.
5. **Specs** — 1993-2002 Mazda RX-7 (FD3S). 1.3L twin-turbo rotary. 276hp.

## Responsive
- On mobile, reduce text panel width to full-width overlays
- Canvas always fills viewport
- Touch scroll behavior works natively with GSAP

## Implementation Order
1. Scaffold Vite project + install deps (three, gsap)
2. Set up Three.js scene, lights, renderer
3. Load GLB model, configure materials/shadows
4. Implement camera position system from JSON
5. Build GSAP ScrollTrigger timeline
6. Create text sections in HTML with scroll-triggered animations
7. Polish: env map, tone mapping, mobile adjustments
