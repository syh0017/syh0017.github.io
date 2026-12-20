import * as THREE from 'three';
import { makeRng } from './utils.js';

/* ------------------------------------------------------------------ */
/*  Rain (instanced camera-facing streak quads)                        */
/* ------------------------------------------------------------------ */

const rainVertex = /* glsl */ `
  uniform float uTime;
  uniform vec2 uWind;
  attribute vec3 aPos;
  attribute vec4 aParams; // speed, length, width, alpha
  varying vec2 vUv;
  varying float vFade;
  varying float vAlpha;

  void main() {
    vUv = uv;
    vAlpha = aParams.w;

    float span = 12.2;
    float phase = aPos.y;
    float speed = aParams.x;
    float y = mod(phase - uTime * speed / span, 1.0) * span;

    // light wind drift proportional to how high the drop still is
    float drift = (span - y) * 0.11;
    vec2 xz = aPos.xz + uWind * drift;
    vec3 center = vec3(xz.x, y, xz.y);

    // rain shadows: the interiors, canopy and under-machine zones stay dry
    float hidden = 0.0;
    if (xz.x > -3.98 && xz.x < 1.52 && xz.y > -4.02 && xz.y < 0.18 && y < 3.66) hidden = 1.0;
    if (xz.x > -6.02 && xz.x < -4.62 && xz.y > -5.66 && xz.y < 0.26 && y < 4.12) hidden = 1.0;
    if (xz.x > -0.68 && xz.x < 1.38 && xz.y > 0.08 && xz.y < 0.9 && y < 2.34) hidden = 1.0;
    if (xz.x > 1.34 && xz.x < 2.1 && xz.y > -2.2 && xz.y < -0.52 && y < 2.02) hidden = 1.0;

    // billboard the streak around the camera, leaning slightly with the wind
    vec3 up = normalize(vec3(uWind.x * 0.2, 1.0, uWind.y * 0.2));
    vec3 toCam = normalize(cameraPosition - center);
    vec3 right = normalize(cross(up, toCam));
    vec3 upV = normalize(cross(toCam, right));
    vec3 wp = center + right * position.x * aParams.z + upV * position.y * aParams.y;

    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
    if (hidden > 0.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0);

    float fadeIn = smoothstep(0.0, 0.7, y);
    float fadeOut = 1.0 - smoothstep(span - 1.4, span, y);
    vFade = fadeIn * fadeOut;
  }
`;

const rainFragment = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vUv;
  varying float vFade;
  varying float vAlpha;

  void main() {
    float across = 1.0 - abs(vUv.x - 0.5) * 2.0;
    across = smoothstep(0.0, 0.72, across);
    float along = smoothstep(0.0, 0.12, vUv.y) * (1.0 - smoothstep(0.62, 1.0, vUv.y));
    float a = across * along * vFade * vAlpha;
    if (a < 0.002) discard;
    gl_FragColor = vec4(uColor * a, 1.0);
  }
`;

export function createRain(scene) {
  const count = 1500;
  const rng = makeRng(88421);

  const base = new THREE.PlaneGeometry(1, 1);
  const quad = new THREE.InstancedBufferGeometry();
  quad.index = base.index;
  quad.setAttribute('position', base.attributes.position);
  quad.setAttribute('uv', base.attributes.uv);
  quad.instanceCount = count;

  const pos = new Float32Array(count * 3);
  const params = new Float32Array(count * 4);
  for (let i = 0; i < count; i++) {
    pos[i * 3 + 0] = -6.9 + rng() * 13.8;
    pos[i * 3 + 1] = rng(); // phase
    pos[i * 3 + 2] = -6.9 + rng() * 13.8;
    const near = rng() > 0.82;
    params[i * 4 + 0] = near ? 11.5 + rng() * 3.5 : 8.5 + rng() * 3.5; // speed
    params[i * 4 + 1] = near ? 0.48 + rng() * 0.4 : 0.32 + rng() * 0.35; // length
    params[i * 4 + 2] = near ? 0.013 + rng() * 0.009 : 0.007 + rng() * 0.006; // width
    params[i * 4 + 3] = near ? 0.55 + rng() * 0.3 : 0.3 + rng() * 0.34; // alpha
  }
  quad.setAttribute('aPos', new THREE.InstancedBufferAttribute(pos, 3));
  quad.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 4));

  const material = new THREE.ShaderMaterial({
    name: 'Rain',
    uniforms: {
      uTime: { value: 0 },
      uWind: { value: new THREE.Vector2(0.75, 0.28) },
      uColor: { value: new THREE.Color(0xb7dcff) },
    },
    vertexShader: rainVertex,
    fragmentShader: rainFragment,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
  });

  const mesh = new THREE.Mesh(quad, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 30;
  mesh.name = 'rain';
  scene.add(mesh);

  return {
    mesh,
    material,
    update(t) {
      material.uniforms.uTime.value = t;
    },
  };
}

/* ------------------------------------------------------------------ */
/*  Rain ripples on the wet road                                       */
/* ------------------------------------------------------------------ */

function onRoad(x, z) {
  // main intersection + the two connecting roads, excluding far sidewalks
  if (z > 5.02 || x > 5.02) return false;
  if (x > 3.2 && z > 1.9) return true; // intersection
  if (z > 1.9 && z < 5.02) {
    // rounded inner corner cut
    if (x > 2.45 && z > 1.15 && Math.hypot(x - 2.45, z - 1.15) < 0.78) return false;
    return x < 3.24;
  }
  if (x > 3.2 && x < 5.02) return true;
  return false;
}

const rippleVertex = /* glsl */ `
  uniform float uTime;
  attribute vec3 aPos;
  attribute vec3 aParams; // phase, rate, size
  varying vec2 vUv;
  varying float vLife;
  varying float vAlpha;

  void main() {
    vUv = uv;
    float life = fract(uTime * aParams.y + aParams.x);
    vLife = life;
    vAlpha = smoothstep(0.0, 0.08, life) * pow(1.0 - life, 1.6) * 0.62;
    float s = aParams.z * (0.22 + 0.78 * life);
    vec3 wp = aPos + vec3(position.x * s, 0.0, position.z * s);
    gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
  }
`;

const rippleFragment = /* glsl */ `
  uniform vec3 uColor;
  varying vec2 vUv;
  varying float vLife;
  varying float vAlpha;

  void main() {
    float r = length(vUv * 2.0 - 1.0);
    float outer = smoothstep(0.74, 0.84, r) * (1.0 - smoothstep(0.9, 0.98, r));
    float inner = smoothstep(0.34, 0.44, r) * (1.0 - smoothstep(0.5, 0.58, r));
    float core = (1.0 - smoothstep(0.0, 0.16, r)) * 0.5;
    float a = (outer + inner * 0.55 + core) * vAlpha;
    if (a < 0.004 || r > 1.0) discard;
    gl_FragColor = vec4(uColor * a, 1.0);
  }
`;

export function createRipples(scene) {
  const rng = makeRng(33917);
  const count = 120;
  const base = new THREE.PlaneGeometry(1, 1).rotateX(-Math.PI / 2);
  const quad = new THREE.InstancedBufferGeometry();
  quad.index = base.index;
  quad.setAttribute('position', base.attributes.position);
  quad.setAttribute('uv', base.attributes.uv);
  quad.instanceCount = count;
  const pos = new Float32Array(count * 3);
  const params = new Float32Array(count * 3);
  let made = 0;
  let guard = 0;
  while (made < count && guard < 5000) {
    guard++;
    const x = -5.7 + rng() * 11.4;
    const z = -5.7 + rng() * 11.4;
    if (!onRoad(x, z)) continue;
    // avoid the inner crosswalk landing corner sidewalk piece (already excluded by onRoad)
    pos[made * 3 + 0] = x;
    pos[made * 3 + 1] = 0.033;
    pos[made * 3 + 2] = z;
    params[made * 3 + 0] = rng();
    params[made * 3 + 1] = 0.6 + rng() * 0.5;
    params[made * 3 + 2] = 0.22 + rng() * 0.34;
    made++;
  }
  quad.instanceCount = made;
  quad.setAttribute('aPos', new THREE.InstancedBufferAttribute(pos, 3));
  quad.setAttribute('aParams', new THREE.InstancedBufferAttribute(params, 3));

  const material = new THREE.ShaderMaterial({
    name: 'RainRipples',
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xbfe3ff) },
    },
    vertexShader: rippleVertex,
    fragmentShader: rippleFragment,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
  });
  const mesh = new THREE.Mesh(quad, material);
  mesh.frustumCulled = false;
  mesh.renderOrder = 12;
  mesh.name = 'rain-ripples';
  scene.add(mesh);

  return {
    mesh,
    material,
    update(t) {
      material.uniforms.uTime.value = t;
    },
  };
}

/* ------------------------------------------------------------------ */
/*  Soft volumetric cone under the corner street lamp                  */
/* ------------------------------------------------------------------ */

export function createLampCone(scene, lampPos = [3.72, 4.16, 2.27], height = 4.2, radius = 2.0) {
  const geo = new THREE.ConeGeometry(radius, height, 40, 1, true);
  const mat = new THREE.ShaderMaterial({
    name: 'LampCone',
    uniforms: {
      uTime: { value: 0 },
      uColor: { value: new THREE.Color(0xbfe6ff) },
      uOpacity: { value: 0.055 },
      uHeight: { value: height },
    },
    vertexShader: /* glsl */ `
      varying vec3 vLocal;
      varying vec3 vWorld;
      void main() {
        vLocal = position;
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorld = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: /* glsl */ `
      uniform float uTime;
      uniform vec3 uColor;
      uniform float uOpacity;
      uniform float uHeight;
      varying vec3 vLocal;
      varying vec3 vWorld;

      void main() {
        // 0 at the apex, 1 at the broad base
        float t = clamp(0.5 - vLocal.y / uHeight, 0.0, 1.0);
        float a = pow(1.0 - t, 1.55) * smoothstep(0.0, 0.07, t) * uOpacity;
        float ang = atan(vLocal.z, vLocal.x);
        // faint vertical shafts of brighter rain-lit air
        float shafts = 0.74 + 0.26 * sin(ang * 9.0 + uTime * 0.28) * sin(ang * 17.0 - uTime * 0.19 + 1.7);
        a *= shafts;
        // soften where the cone meets the ground
        a *= smoothstep(0.0, 0.1, vWorld.y + 0.05);
        gl_FragColor = vec4(uColor * a, 1.0);
      }
    `,
    transparent: true,
    depthWrite: false,
    depthTest: true,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    fog: false,
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.position.set(lampPos[0], lampPos[1] - height / 2, lampPos[2]);
  mesh.renderOrder = 11;
  mesh.frustumCulled = false;
  mesh.name = 'lamp-cone';
  scene.add(mesh);
  return {
    mesh,
    material: mat,
    update(t) {
      mat.uniforms.uTime.value = t;
    },
  };
}

/* ------------------------------------------------------------------ */
/*  Global mood lighting                                               */
/* ------------------------------------------------------------------ */

export function addGlobalLights(scene) {
  const hemi = new THREE.HemisphereLight(0x86a8ee, 0x2d243f, 0.74);
  scene.add(hemi);

  const moon = new THREE.DirectionalLight(0xbcd7ff, 1.3);
  moon.position.set(-6.5, 11.5, 9.0);
  moon.target.position.set(0, 0.5, 0);
  moon.castShadow = true;
  moon.shadow.mapSize.set(2048, 2048);
  moon.shadow.camera.near = 1;
  moon.shadow.camera.far = 36;
  moon.shadow.camera.left = -10;
  moon.shadow.camera.right = 10;
  moon.shadow.camera.top = 10;
  moon.shadow.camera.bottom = -10;
  moon.shadow.bias = -0.0004;
  moon.shadow.normalBias = 0.035;
  moon.shadow.radius = 2;
  scene.add(moon);
  scene.add(moon.target);

  // faint cool rim from the far side; it lifts silhouettes without flattening the cel bands
  const rim = new THREE.DirectionalLight(0x6e90ff, 0.3);
  rim.position.set(5, 6, -7);
  rim.target.position.set(0, 1, 0);
  scene.add(rim);
  scene.add(rim.target);

  return { hemi, moon, rim };
}
