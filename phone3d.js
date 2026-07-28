import * as THREE from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import {
  prefersReducedMotion, createRenderer, createPerspectiveCamera, addStudioLighting,
  fitModelToPivot, observeElementResize, onViewportResize, createVisibilityGate, attachLoadFade,
} from './scene-utils.js';

// ============================================================
// MODELLO 3D IPHONE — fisso sul lato destro, visibile dalla hero.
// Ruota attorno all'asse verticale (come una porta girevole, sull'asse
// che divide lo schermo a meta in verticale) dal retro al fronte,
// man mano che si scorre fino alla sezione servizi (card "App Mobile").
// ============================================================
const wrap = document.getElementById('phone3dFixed');
const canvas = document.getElementById('phoneCanvas');
const skeletonEl = document.getElementById('phoneSkeleton');
const targetSection = document.querySelector('.services');

if (wrap && canvas && targetSection) {
  const reduceMotion = prefersReducedMotion();

  const renderer = createRenderer(canvas, { alpha: true, antialias: true, maxPixelRatio: 2 });

  const scene = new THREE.Scene();
  const camera = createPerspectiveCamera({ fov: 30, near: 0.1, far: 100, position: [0, 0, 5] });

  addStudioLighting(scene, {
    ambientIntensity: 1.8,
    keyIntensity: 2, keyPosition: [2, 3, 4],
    fillIntensity: 1, fillPosition: [-2, -1, 3],
  });

  // Trovato per test diretto sul modello: a riposo il modello mostra il retro
  // verso la camera; ruotando di 180deg su Y (asse verticale, a meta schermo)
  // si porta lo schermo verso chi guarda.
  const ROT_Y_START = 0;         // retro verso chi guarda
  const ROT_Y_END = Math.PI;     // fronte/schermo verso chi guarda

  const pivot = new THREE.Group();
  pivot.rotation.set(0, ROT_Y_START, 0);
  scene.add(pivot);

  const loadFade = attachLoadFade(canvas, { skeleton: skeletonEl });

  new GLTFLoader().load('Iphone/source/iphone.glb', (gltf) => {
    fitModelToPivot(gltf.scene, pivot, 2.4);
    loadFade.ready();
    render();
  });

  let sceneVisible = true;
  function render() {
    if (!sceneVisible) return;
    renderer.render(scene, camera);
  }

  let targetY = 0;
  function computeTarget() {
    const rect = targetSection.getBoundingClientRect();
    // punto assoluto nel documento in cui la card "App Mobile" e centrata in vista
    targetY = rect.top + window.scrollY + rect.height * 0.35;
  }

  function update() {
    const vh = window.innerHeight || document.documentElement.clientHeight;
    let progress = window.scrollY / Math.max(1, targetY - vh * 0.5);
    progress = Math.min(1, Math.max(0, progress));
    pivot.rotation.y = reduceMotion ? ROT_Y_END : ROT_Y_START + (ROT_Y_END - ROT_Y_START) * progress;
    render();

    const rect = targetSection.getBoundingClientRect();
    wrap.classList.toggle('hide', rect.bottom < vh * 0.15);
  }

  observeElementResize(wrap, ({ width, height }) => {
    if (!width || !height) return;
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    renderer.setSize(width, height, false);
    render();
  });

  computeTarget();
  update();

  createVisibilityGate(wrap, {
    onChange: (isVisible) => {
      sceneVisible = isVisible;
      if (isVisible) render();
    },
  });

  document.addEventListener('scroll', update, { passive: true });
  onViewportResize(() => { computeTarget(); update(); });
}
