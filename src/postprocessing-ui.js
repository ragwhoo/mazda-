export function createPostProcessingUI(passes, renderer) {
  const panel = document.createElement('div')
  panel.id = 'pp-panel'
  Object.assign(panel.style, {
    position: 'fixed', top: '10px', right: '10px', zIndex: 9999,
    background: 'rgba(0,0,0,0.85)', color: '#ccc', fontFamily: 'monospace', fontSize: '12px',
    padding: '12px', borderRadius: '8px', maxHeight: '90vh', overflowY: 'auto',
    minWidth: '220px',
  })

  function section(title, defaults, params, applyFn) {
    const box = document.createElement('div')
    box.style.cssText = 'margin-bottom:10px;border-bottom:1px solid #333;padding-bottom:8px'

    const header = document.createElement('div')
    header.style.cssText = 'display:flex;align-items:center;gap:6px;margin-bottom:4px'

    const cb = document.createElement('input')
    cb.type = 'checkbox'
    cb.checked = true
    cb.style.cssText = 'accent-color:#c00'
    cb.onchange = () => {
      box.querySelectorAll('input[type="range"]').forEach(el => el.disabled = !cb.checked)
    }

    const lbl = document.createElement('span')
    lbl.textContent = title
    lbl.style.cssText = 'color:#fff;font-weight:bold;font-size:13px'

    header.append(cb, lbl)
    box.append(header)

    params.forEach((p, i) => {
      const row = document.createElement('div')
      row.style.cssText = 'display:flex;align-items:center;gap:6px;margin:2px 0'

      const name = document.createElement('span')
      name.textContent = p.name
      name.style.cssText = 'flex:1;font-size:11px'

      const val = document.createElement('span')
      val.textContent = defaults[i]
      val.style.cssText = 'width:35px;text-align:right;font-size:11px'

      const slider = document.createElement('input')
      slider.type = 'range'
      slider.min = p.min
      slider.max = p.max
      slider.step = p.step
      slider.value = defaults[i]
      slider.style.cssText = 'flex:1;height:4px;accent-color:#c00'
      slider.oninput = () => {
        const v = parseFloat(slider.value)
        val.textContent = v.toFixed(2)
        applyFn(i, v)
      }

      row.append(name, slider, val)
      box.append(row)
    })

    panel.append(box)
  }

  const {
    ssrPass, ssaoPass, bokehPass, bloomPass, caPass, vigPass,
    filmPass, sharpPass, cbPass, smaaPass,
  } = passes

  section('SSR', [0.4, 3, 0.02], [
    { name: 'opacity', min: 0, max: 1, step: 0.01 },
    { name: 'maxDist', min: 0.1, max: 20, step: 0.1 },
    { name: 'thickness', min: 0.001, max: 0.1, step: 0.001 },
  ], (i, v) => {
    if (i === 0) ssrPass.opacity = v
    if (i === 1) ssrPass.maxDistance = v
    if (i === 2) ssrPass.thickness = v
  })

  section('SSAO', [16, 0.008, 0.15], [
    { name: 'radius', min: 1, max: 64, step: 1 },
    { name: 'minDist', min: 0.001, max: 0.05, step: 0.001 },
    { name: 'maxDist', min: 0.01, max: 1, step: 0.01 },
  ], (i, v) => {
    if (i === 0) ssaoPass.kernelRadius = v
    if (i === 1) ssaoPass.minDistance = v
    if (i === 2) ssaoPass.maxDistance = v
  })

  section('DoF', [2.5, 0.015, 0.8], [
    { name: 'focus', min: 0.1, max: 10, step: 0.1 },
    { name: 'aperture', min: 0, max: 0.1, step: 0.001 },
    { name: 'maxBlur', min: 0, max: 3, step: 0.01 },
  ], (i, v) => {
    if (i === 0) bokehPass.uniforms.focus.value = v
    if (i === 1) bokehPass.uniforms.aperture.value = v
    if (i === 2) bokehPass.uniforms.maxblur.value = v
  })

  section('Bloom', [0.1, 0.2, 0.1], [
    { name: 'strength', min: 0, max: 3, step: 0.01 },
    { name: 'radius', min: 0, max: 1, step: 0.01 },
    { name: 'threshold', min: 0, max: 1, step: 0.01 },
  ], (i, v) => {
    if (i === 0) bloomPass.strength = v
    if (i === 1) bloomPass.radius = v
    if (i === 2) bloomPass.threshold = v
  })

  section('Chr. Aberr.', [0.002], [
    { name: 'offset', min: 0, max: 0.02, step: 0.0001 },
  ], (i, v) => {
    caPass.uniforms.offset.value = v
  })

  section('Vignette', [0.55, 0.45], [
    { name: 'darkness', min: 0, max: 1, step: 0.01 },
    { name: 'offset', min: 0, max: 1, step: 0.01 },
  ], (i, v) => {
    if (i === 0) vigPass.uniforms.darkness.value = v
    if (i === 1) vigPass.uniforms.offset.value = v
  })

  section('Grain', [0.3], [
    { name: 'intensity', min: 0, max: 1, step: 0.01 },
  ], (i, v) => {
    filmPass.uniforms.intensity.value = v
  })

  section('Sharpness', [0.4], [
    { name: 'amount', min: 0, max: 2, step: 0.01 },
  ], (i, v) => {
    sharpPass.uniforms.amount.value = v
  })

  section('Color', [0, 0, 1, 1], [
    { name: 'temp', min: -1, max: 1, step: 0.01 },
    { name: 'tint', min: -1, max: 1, step: 0.01 },
    { name: 'sat', min: 0, max: 2, step: 0.01 },
    { name: 'contrast', min: 0, max: 2, step: 0.01 },
  ], (i, v) => {
    if (i === 0) cbPass.uniforms.temperature.value = v
    if (i === 1) cbPass.uniforms.tint.value = v
    if (i === 2) cbPass.uniforms.saturation.value = v
    if (i === 3) cbPass.uniforms.contrast.value = v
  })

  section('Exposure', [renderer.toneMappingExposure], [
    { name: 'exposure', min: 0, max: 3, step: 0.01 },
  ], (i, v) => {
    renderer.toneMappingExposure = v
  })

  const collapse = document.createElement('button')
  collapse.textContent = '✕'
  Object.assign(collapse.style, {
    position: 'absolute', top: '6px', right: '6px',
    background: 'none', color: '#666', border: 'none', cursor: 'pointer',
    fontFamily: 'monospace', fontSize: '14px',
  })
  collapse.onclick = () => { panel.style.display = 'none'; toggle.style.display = 'block' }
  panel.querySelector('div').before(collapse)

  const style = document.createElement('style')
  style.textContent = `
    #pp-panel::-webkit-scrollbar { width: 4px }
    #pp-panel::-webkit-scrollbar-thumb { background: #555; border-radius: 2px }
    #pp-panel input[type="range"] { -webkit-appearance: none; appearance: none; background: #333; border-radius: 2px; outline: none }
    #pp-panel input[type="range"]::-webkit-slider-thumb { -webkit-appearance: none; width: 10px; height: 10px; border-radius: 50%; background: #c00; cursor: pointer }
  `
  document.head.append(style)
  document.body.append(toggle, panel)
}
