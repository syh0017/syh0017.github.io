import * as THREE from 'three';
import { Reflector } from 'three/addons/objects/Reflector.js';

/* ------------------------------------------------------------------ */
/*  Wet asphalt: a planar reflector blended over the road with        */
/*  procedural puddle patches, ripples and a vertical reflection smear */
/* ------------------------------------------------------------------ */

const WetRoadShader = {
  name: 'WetRoadShader',
  uniforms: {
    color: { value: null },
    tDiffuse: { value: null },
    textureMatrix: { value: null },
    uTime: { value: 0 },
    uTint: { value: new THREE.Color(0x6ea4ff) },
  },

  vertexShader: /* glsl */ `
    uniform mat4 textureMatrix;
    varying vec4 vUv;
    varying vec3 vWorld;

    void main() {
      vUv = textureMatrix * vec4(position, 1.0);
      vec4 wp = modelMatrix * vec4(position, 1.0);
      vWorld = wp.xyz;
      gl_Position = projectionMatrix * viewMatrix * wp;
    }
  `,

  fragmentShader: /* glsl */ `
    uniform sampler2D tDiffuse;
    uniform float uTime;
    uniform vec3 uTint;
    varying vec4 vUv;
    varying vec3 vWorld;

    float hash21(vec2 p) {
      p = fract(p * vec2(123.34, 456.21));
      p += dot(p, p + 45.32);
      return fract(p.x * p.y);
    }

    float vnoise(vec2 p) {
      vec2 i = floor(p);
      vec2 f = fract(p);
      f = f * f * (3.0 - 2.0 * f);
      float a = hash21(i);
      float b = hash21(i + vec2(1.0, 0.0));
      float c = hash21(i + vec2(0.0, 1.0));
      float d = hash21(i + vec2(1.0, 1.0));
      return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
    }

    float fbm(vec2 p) {
      float s = 0.0;
      float a = 0.5;
      for (int i = 0; i < 4; i++) {
        s += a * vnoise(p);
        p = p * 2.03 + vec2(17.1, 9.2);
        a *= 0.5;
      }
      return s;
    }

    void main() {
      vec2 p = vWorld.xz;
      float n1 = fbm(p * 1.08 + vec2(2.3, 7.7));
      float n2 = fbm(p * 3.6 + vec2(-1.7, 4.2));
      float n3 = fbm(p * 11.0 + vec2(0.3, -2.2));

      // puddle patches: large soft shapes with a little fine detail
      float puddle = smoothstep(0.50, 0.67, n1 * 0.70 + n2 * 0.30);

      float t = uTime;
      vec2 sway = vec2(
        sin(p.y * 6.5 + t * 1.4 + n1 * 5.0),
        cos(p.x * 5.5 - t * 1.2 + n2 * 4.0)
      ) * (0.35 + 0.65 * n2);
      vec2 micro = vec2(
        sin(p.y * 25.0 + t * 3.2 + n3 * 10.0),
        cos(p.x * 22.0 - t * 2.8 + n1 * 8.0)
      );

      vec4 uv = vUv;
      uv.xy += (sway * 0.011 + micro * 0.0026) * uv.w * (0.45 + puddle * 0.95);

      // vertical smear: stretched reflections are what make wet asphalt read at night
      vec4 uvA = uv;
      vec4 uvB = uv;
      uvA.y += uv.w * 0.0055;
      uvB.y -= uv.w * 0.0042;
      vec3 r0 = texture2DProj(tDiffuse, uv).rgb;
      vec3 r1 = texture2DProj(tDiffuse, uvA).rgb;
      vec3 r2 = texture2DProj(tDiffuse, uvB).rgb;
      vec3 refl = r0 * 0.62 + r1 * 0.22 + r2 * 0.16;

      refl = max(refl, 0.0) * vec3(0.80, 0.92, 1.08);
      // a touch of extra bloom-like glow in the puddles
      refl += refl * refl * (0.12 + puddle * 0.3);

      float wet = 0.14 + puddle * 0.54 + smoothstep(0.74, 0.92, n3) * 0.06;

      // long soft sheen bands that catch the streetlight
      float band = smoothstep(0.55, 0.9, vnoise(vec2(p.x * 1.7 + n2 * 2.0, p.y * 15.0 + t * 0.15)));
      float sheen = band * 0.014 * (0.4 + puddle);

      vec3 col = refl * wet + uTint * sheen;
      gl_FragColor = vec4(col, 1.0);
    }
  `,
};

export function createWetRoad({ textureWidth = 1024, textureHeight = 768 } = {}) {
  const geometry = new THREE.PlaneGeometry(11.97, 11.97);
  const reflector = new Reflector(geometry, {
    clipBias: 0.003,
    textureWidth,
    textureHeight,
    color: 0x8090b0,
    shader: WetRoadShader,
    multisample: 0,
  });
  reflector.name = 'wet-road';
  reflector.rotation.x = -Math.PI / 2;
  reflector.position.y = 0.026;
  reflector.renderOrder = 4;
  reflector.material.transparent = true;
  reflector.material.depthWrite = false;
  reflector.material.blending = THREE.AdditiveBlending;
  reflector.material.uniforms.uTime.value = 0;

  return {
    mesh: reflector,
    setSize(w, h) {
      reflector.getRenderTarget().setSize(Math.max(256, Math.round(w)), Math.max(256, Math.round(h)));
    },
    update(t) {
      reflector.material.uniforms.uTime.value = t;
    },
  };
}
