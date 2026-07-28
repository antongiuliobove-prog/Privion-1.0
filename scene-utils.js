import * as THREE from 'three';

// ============================================================
// SCENE UTILS — helper condivisi per le scene 3D del sito.
// Usato oggi da phone3d.js (iPhone nella hero); pensato per essere
// riusato dalle future scene "showcase" senza duplicare boilerplate.
// ============================================================

export function prefersReducedMotion() {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function clampPixelRatio(max = 2) {
  return Math.min(window.devicePixelRatio || 1, max);
}

export function createRenderer(canvas, { alpha = true, antialias = true, maxPixelRatio = 2 } = {}) {
  const renderer = new THREE.WebGLRenderer({ canvas, alpha, antialias });
  renderer.setPixelRatio(clampPixelRatio(maxPixelRatio));
  return renderer;
}

export function createPerspectiveCamera({ fov = 35, near = 0.1, far = 100, position = [0, 0, 5] } = {}) {
  const camera = new THREE.PerspectiveCamera(fov, 1, near, far);
  camera.position.set(...position);
  return camera;
}

export function addStudioLighting(scene, {
  ambientIntensity = 1.8,
  keyIntensity = 2, keyPosition = [2, 3, 4],
  fillIntensity = 1, fillPosition = [-2, -1, 3],
} = {}) {
  const ambient = new THREE.AmbientLight(0xffffff, ambientIntensity);
  const key = new THREE.DirectionalLight(0xffffff, keyIntensity);
  key.position.set(...keyPosition);
  const fill = new THREE.DirectionalLight(0xffffff, fillIntensity);
  fill.position.set(...fillPosition);
  scene.add(ambient, key, fill);
  return { ambient, key, fill };
}

// Centra un modello caricato e scala il pivot che lo contiene fino a targetSize.
export function fitModelToPivot(model, pivot, targetSize = 2.4) {
  const box = new THREE.Box3().setFromObject(model);
  const size = new THREE.Vector3();
  const center = new THREE.Vector3();
  box.getSize(size);
  box.getCenter(center);
  model.position.sub(center);
  pivot.scale.setScalar(targetSize / Math.max(size.x, size.y, size.z));
  pivot.add(model);
  return pivot;
}

// Osserva le dimensioni di un elemento (ResizeObserver, con fallback su window resize).
export function observeElementResize(el, onResize) {
  if (!el) return () => {};
  if (typeof ResizeObserver !== 'undefined') {
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect;
      onResize({ width, height });
    });
    ro.observe(el);
    return () => ro.disconnect();
  }
  const handler = () => onResize({ width: el.clientWidth, height: el.clientHeight });
  window.addEventListener('resize', handler);
  handler();
  return () => window.removeEventListener('resize', handler);
}

// Resize/orientation "leggero" per ricalcoli non legati direttamente al canvas.
export function onViewportResize(callback, { debounceMs = 120 } = {}) {
  let t;
  const handler = () => { clearTimeout(t); t = setTimeout(callback, debounceMs); };
  window.addEventListener('resize', handler);
  window.addEventListener('orientationchange', handler);
  return () => {
    window.removeEventListener('resize', handler);
    window.removeEventListener('orientationchange', handler);
    clearTimeout(t);
  };
}

// Gating via IntersectionObserver: evita di renderizzare scene fuori viewport.
export function createVisibilityGate(el, { onChange, rootMargin = '200px 0px', threshold = 0 } = {}) {
  if (!el || typeof IntersectionObserver === 'undefined') { onChange?.(true); return () => {}; }
  const io = new IntersectionObserver((entries) => {
    entries.forEach((entry) => onChange?.(entry.isIntersecting));
  }, { rootMargin, threshold });
  io.observe(el);
  return () => io.disconnect();
}

// Fade-in skeleton -> canvas al termine del caricamento di un asset.
export function attachLoadFade(canvas, { skeleton } = {}) {
  canvas.classList.add('scene-canvas');
  if (skeleton) skeleton.classList.add('scene-skeleton');
  return {
    ready() {
      canvas.classList.add('is-ready');
      if (skeleton) skeleton.classList.add('is-done');
    },
  };
}

// Render loop opzionale per future scene ad animazione continua
// (non usato da phone3d.js, che resta scroll-driven; riservato a showcase future).
export function createRenderLoop(renderFn) {
  let rafId = null;
  let running = false;
  function frame() {
    if (!running) return;
    renderFn();
    rafId = requestAnimationFrame(frame);
  }
  return {
    start() { if (!running) { running = true; frame(); } },
    stop() { running = false; if (rafId) cancelAnimationFrame(rafId); rafId = null; },
  };
}
