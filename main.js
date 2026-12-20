import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';

import { fontCss, fontSampleText } from './generated-fonts.js';
import { loadBundledFonts } from './utils.js';
import { buildStreet } from './street.js';
import { buildStore } from './store.js';
import { buildProps } from './props.js';
import { buildNeighbor } from './neighbor.js';
import { buildInfrastructure } from './infrastructure.js';
import { createWetRoad } from './wet.js';
import { createRain, createRipples, createLampCone, addGlobalLights } from './atmosphere.js';

/* ------------------------------------------------------------------ */
/*  Final grade pass (operates after OutputPass, in display space)     */
/* ------------------------------------------------------------------ */

const GradeShader = {
  uniforms: {
    tDiffuse: { value: null },
    uTime: { value: 0 },
    uResolution: { value: new THREE.Vector2(1, 1) },
  },
  vertexShader: /* glsl */ `
    varying vec2 vUv;
    void main() {
      vUv = uv;
      gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
    }
  `,
  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec2 uResolution;
    varying vec2 vUv;

    float hash(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    void main() {
      vec3 col = texture2D(tDiffuse, vUv).rgb;

      // gentle filmic S-curve and a touch of saturation for the anime palette
      float luma = dot(col, vec3(0.2126, 0.7152, 0.0722));
      col = mix(vec3(luma), col, 1.075);
      col = mix(col, col * col * (3.0 - 2.0 * col), 0.22);

      // cool shadows, warm highlights
      col += vec3(-0.010, 0.004, 0.028) * (1.0 - smoothstep(0.0, 0.6, luma));
      col += vec3(0.018, 0.008, -0.006) * smoothstep(0.55, 1.0, luma);

      // soft elliptical vignette
      vec2 q = vUv - vec2(0.5, 0.5);
      float r = length(q * vec2(1.14, 1.0));
      float vig = smoothstep(0.82, 0.32, r);
      col *= mix(0.62, 1.0, vig);

      // a deep indigo studio halo behind the miniature, plus a breath of blue in the corners
      vec2 hq = (vUv - vec2(0.5, 0.58)) * vec2(1.06, 1.42);
      float halo = exp(-dot(hq, hq) * 6.2);
      float dark = 1.0 - smoothstep(0.025, 0.34, luma);
      col += vec3(0.018, 0.042, 0.094) * halo * dark;
      col += vec3(0.010, 0.018, 0.042) * (1.0 - vig) * dark;

      // subtle animated grain, enough to stop banding in the dark gradients
      float n = hash(vUv * uResolution + vec2(fract(uTime * 0.37) * 91.7, fract(uTime * 0.61) * 57.3)) - 0.5;
      col += n * 0.013;

      gl_FragColor = vec4(max(col, 0.0), 1.0);
    }
  `,
};

/* ------------------------------------------------------------------ */
/*  App                                                                */
/* ------------------------------------------------------------------ */

const DEFAULT_VIEW = {
  position: [13.34, 10.49, 15.04],
  target: [-0.08, 1.85, 0.42],
};

async function boot() {
  // Inject the embedded font subsets and make sure every glyph is available
  // before we paint the canvas-based signage textures.
  const fontStyle = document.createElement('style');
  fontStyle.textContent = fontCss;
  document.head.appendChild(fontStyle);
  await loadBundledFonts(fontSampleText);

  const canvas = document.getElementById('scene');
  const fallback = document.getElementById('fallback');

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({
      canvas,
      antialias: false,
      alpha: false,
      stencil: false,
      powerPreference: 'high-performance',
    });
  } catch (err) {
    if (fallback) fallback.style.display = 'flex';
    throw err;
  }

  const rawDpr = window.devicePixelRatio || 1;
  const pixelRatio = Math.min(rawDpr, window.innerWidth < 820 || window.innerHeight < 600 ? 1.5 : 1.75);
  renderer.setPixelRatio(pixelRatio);
  renderer.setSize(window.innerWidth, window.innerHeight, false);
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.96;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.setClearColor(0x060b17, 1);

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x060b17);
  scene.fog = new THREE.FogExp2(0x081020, 0.0095);

  const camera = new THREE.PerspectiveCamera(32, window.innerWidth / window.innerHeight, 0.1, 90);
  camera.position.set(...DEFAULT_VIEW.position);

  const controls = new OrbitControls(camera, canvas);
  controls.target.set(...DEFAULT_VIEW.target);
  controls.enableDamping = true;
  controls.dampingFactor = 0.065;
  controls.rotateSpeed = 0.55;
  controls.zoomSpeed = 0.72;
  controls.panSpeed = 0.6;
  controls.screenSpacePanning = true;
  controls.minDistance = 8.5;
  controls.maxDistance = 33;
  controls.minPolarAngle = 0.24;
  controls.maxPolarAngle = 1.46;
  controls.autoRotate = false;
  controls.autoRotateSpeed = 0.55;
  controls.update();

  const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let autoEnabled = !reduceMotion;
  let autoTimer = null;
  let idleTimer = null;
  let userHasInteracted = false;

  // The square diorama is wider than it is tall on screen, so portrait viewports
  // pull the camera back until the whole street corner fits horizontally.
  const baseTarget = new THREE.Vector3(...DEFAULT_VIEW.target);
  const basePos = new THREE.Vector3(...DEFAULT_VIEW.position);
  const baseDistance = basePos.distanceTo(baseTarget);
  let fitFactor = 1;

  function fitForAspect(aspect) {
    fitFactor = THREE.MathUtils.clamp(1.6 / aspect, 1, 3.2);
    controls.maxDistance = Math.max(33, baseDistance * fitFactor * 1.35);
    if (!userHasInteracted) {
      const dir = basePos.clone().sub(baseTarget).normalize();
      controls.target.copy(baseTarget);
      camera.position.copy(baseTarget).addScaledVector(dir, baseDistance * fitFactor);
      controls.update();
    }
  }
  fitForAspect(window.innerWidth / window.innerHeight);

  function scheduleAuto(delay) {
    if (!autoEnabled) return;
    clearTimeout(autoTimer);
    autoTimer = setTimeout(() => {
      // only orbit while the visitor is idle, and only until the first interaction
      if (!dragging && !userHasInteracted) controls.autoRotate = true;
    }, delay);
  }

  let dragging = false;
  controls.addEventListener('start', () => {
    dragging = true;
    userHasInteracted = true;
    // the slow showcase orbit is only an intro; once the visitor takes over,
    // the camera stays exactly where they leave it
    autoEnabled = false;
    controls.autoRotate = false;
    clearTimeout(autoTimer);
    clearTimeout(idleTimer);
    document.body.classList.add('dragging');
  });
  controls.addEventListener('end', () => {
    dragging = false;
    document.body.classList.remove('dragging');
  });

  // Keep the model centred while still allowing a little manual panning.
  controls.addEventListener('change', () => {
    const t = controls.target;
    t.x = THREE.MathUtils.clamp(t.x, -3.4, 3.4);
    t.y = THREE.MathUtils.clamp(t.y, 0.7, 4.6);
    t.z = THREE.MathUtils.clamp(t.z, -3.4, 3.6);
  });

  /* ---------------- build the miniature world ---------------- */
  const world = new THREE.Group();
  world.name = 'rainy-corner-diorama';
  scene.add(world);

  buildStreet(world);
  buildStore(world);
  buildProps(world);
  buildNeighbor(world);
  buildInfrastructure(world);

  addGlobalLights(scene);

  // wet asphalt mirror + animated rain + ripples
  const reflW = Math.round(window.innerWidth * Math.min(pixelRatio, 1.5) * 0.62);
  const reflH = Math.round(window.innerHeight * Math.min(pixelRatio, 1.5) * 0.62);
  const wet = createWetRoad({
    textureWidth: Math.min(1600, Math.max(480, reflW)),
    textureHeight: Math.min(1100, Math.max(360, reflH)),
  });
  scene.add(wet.mesh);

  const rain = createRain(scene);
  const ripples = createRipples(scene);
  const lampCone = createLampCone(scene, [3.72, 4.16, 2.27]);

  /* ---------------- post-processing ---------------- */
  const size = new THREE.Vector2(window.innerWidth, window.innerHeight);
  const renderTarget = new THREE.WebGLRenderTarget(
    Math.round(size.x * pixelRatio),
    Math.round(size.y * pixelRatio),
    { type: THREE.HalfFloatType, samples: 4, depthBuffer: true, stencilBuffer: false }
  );
  const composer = new EffectComposer(renderer, renderTarget);
  composer.setPixelRatio(pixelRatio);
  composer.setSize(size.x, size.y);

  const renderPass = new RenderPass(scene, camera);
  composer.addPass(renderPass);

  const bloom = new UnrealBloomPass(new THREE.Vector2(size.x, size.y), 0.38, 0.58, 0.92);
  composer.addPass(bloom);

  const outputPass = new OutputPass();
  composer.addPass(outputPass);

  const gradePass = new ShaderPass(GradeShader);
  gradePass.uniforms.uResolution.value.set(size.x, size.y);
  composer.addPass(gradePass);

  /* ---------------- resize ---------------- */
  function resize() {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    fitForAspect(camera.aspect);
    renderer.setPixelRatio(pixelRatio);
    renderer.setSize(w, h, false);
    composer.setPixelRatio(pixelRatio);
    composer.setSize(w, h);
    bloom.setSize(w, h);
    gradePass.uniforms.uResolution.value.set(w, h);
    wet.setSize(
      Math.min(1600, Math.max(480, Math.round(w * Math.min(pixelRatio, 1.5) * 0.62))),
      Math.min(1100, Math.max(360, Math.round(h * Math.min(pixelRatio, 1.5) * 0.62)))
    );
  }
  window.addEventListener('resize', resize);

  /* ---------------- animation loop ---------------- */
  const clock = new THREE.Clock();
  let elapsed = 0;
  let frames = 0;

  function frame() {
    const dt = Math.min(clock.getDelta(), 0.05);
    elapsed += dt;

    controls.update();
    wet.update(elapsed);
    rain.update(elapsed);
    ripples.update(elapsed);
    lampCone.update(elapsed);
    gradePass.uniforms.uTime.value = elapsed;

    composer.render(dt);

    if (frames === 1) {
      canvas.classList.add('ready');
    }
    frames++;
    requestAnimationFrame(frame);
  }

  // debug / verification hooks (not UI; harmless in production)
  window.__diorama = {
    scene,
    camera,
    controls,
    renderer,
    composer,
    bloom,
    wet,
    rain,
    ripples,
    lampCone,
    gradePass,
    defaultView: DEFAULT_VIEW,
    setView(position, target) {
      controls.autoRotate = false;
      autoEnabled = false;
      userHasInteracted = true;
      clearTimeout(autoTimer);
      clearTimeout(idleTimer);
      camera.position.set(position[0], position[1], position[2]);
      controls.target.set(target[0], target[1], target[2]);
      controls.update();
    },
    setAutoRotate(value) {
      autoEnabled = !!value;
      controls.autoRotate = !!value;
      clearTimeout(autoTimer);
      clearTimeout(idleTimer);
      if (value) scheduleAuto(0);
    },
    get elapsed() {
      return elapsed;
    },
    get frames() {
      return frames;
    },
  };

  // first frame, then fade the canvas in and start the idle orbit
  requestAnimationFrame(frame);
  requestAnimationFrame(() => {
    canvas.classList.add('ready');
  });
  scheduleAuto(3500);
}

boot().catch((err) => {
  console.error(err);
  const fallback = document.getElementById('fallback');
  if (fallback) fallback.style.display = 'flex';
});
