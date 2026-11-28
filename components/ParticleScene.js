'use client';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { buildShapes, SHAPE_COUNT } from '../lib/shapes';
import { sceneState } from '../lib/sceneState';

const attrs = Array.from({ length: SHAPE_COUNT }, (_, i) => `attribute vec3 aP${i};`).join('\n');
const blend = Array.from({ length: SHAPE_COUNT }, (_, i) => `aP${i} * w(${i}.0)`).join(' + ');

const vertexShader = /* glsl */ `
  uniform float uTime;
  uniform float uFrom;
  uniform float uTo;
  uniform float uT;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform float uTurbulence;
  ${attrs}
  attribute float aRand;
  varying float vRand;
  varying float vDepth;

  float w(float i) {
    return (1.0 - uT) * step(abs(uFrom - i), 0.5) + uT * step(abs(uTo - i), 0.5);
  }

  void main() {
    vec3 p = ${blend};

    // particles leave formation mid-transition, then settle into the next shape
    float burst = sin(uT * 3.14159265);
    vec3 dir = normalize(vec3(aRand - 0.5, fract(aRand * 7.31) - 0.5, fract(aRand * 13.7) - 0.5));
    p += dir * burst * (0.9 + aRand);

    // slow breathing, plus turbulence from scroll speed
    float t = uTime * 0.6 + aRand * 40.0;
    p += vec3(sin(t), cos(t * 0.8), sin(t * 1.3)) * (0.025 + uTurbulence * 0.12);

    vec4 mv = modelViewMatrix * vec4(p, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = uSize * uPixelRatio * (0.55 + aRand * 0.9) / -mv.z;
    vRand = aRand;
    vDepth = -mv.z;
  }
`;

const fragmentShader = /* glsl */ `
  uniform vec3 uInk;
  uniform vec3 uAccent;
  uniform float uAlpha;
  varying float vRand;
  varying float vDepth;

  void main() {
    float d = length(gl_PointCoord - 0.5);
    if (d > 0.5) discard;
    float a = smoothstep(0.5, 0.05, d);
    vec3 col = mix(uInk, uAccent, step(0.86, vRand));
    float fog = clamp(1.5 - vDepth * 0.13, 0.2, 1.0);
    gl_FragColor = vec4(col, a * uAlpha * fog);
  }
`;

// where each shape sits on screen (desktop): x, y, scale, opacity
const LAYOUT = [
  [1.9, 0.35, 0.9, 0.9],   // hero: beside the name
  [1.3, -2.35, 0.62, 0.4], // Yoddit: low, under the stack, away from the text
  [0.0, 0.2, 1.05, 0.3],   // CYedin: behind the video, faint
  [-2.1, 0.0, 1.0, 0.55],  // PCA: behind the visuals column
  [0.0, -1.15, 1.25, 0.55],// mountain
  [0.0, 0.0, 1.0, 0.35],   // lattice
  [0.0, 0.0, 1.1, 0.9],    // ring
];

function Particles({ count, mobile }) {
  const material = useRef();
  const group = useRef();
  const morph = useRef({ from: 0, to: 0, t: 1 });
  const { gl, camera, setDpr } = useThree();
  const perf = useRef({ frames: 0, time: 0, dpr: Math.min(window.devicePixelRatio, 1.25) });
  const scrollMax = useRef(1);
  useEffect(() => {
    const measure = () => { scrollMax.current = Math.max(1, document.documentElement.scrollHeight - window.innerHeight); };
    measure();
    window.addEventListener('resize', measure);
    const id = setInterval(measure, 2000);
    return () => { window.removeEventListener('resize', measure); clearInterval(id); };
  }, []);

  const geometry = useMemo(() => {
    const shapes = buildShapes(count);
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(shapes[0], 3));
    shapes.forEach((s, i) => g.setAttribute(`aP${i}`, new THREE.BufferAttribute(s, 3)));
    const r = new Float32Array(count);
    for (let i = 0; i < count; i++) r[i] = Math.random();
    g.setAttribute('aRand', new THREE.BufferAttribute(r, 1));
    return g;
  }, [count]);

  const uniforms = useMemo(
    () => ({
      uTime: { value: 0 },
      uFrom: { value: 0 },
      uTo: { value: 0 },
      uT: { value: 1 },
      uSize: { value: mobile ? 34 : 34 },
      uPixelRatio: { value: 1 },
      uTurbulence: { value: 0 },
      uAlpha: { value: 0 },
      uInk: { value: new THREE.Color('#eee7da') },
      uAccent: { value: new THREE.Color('#ff5a1f') },
    }),
    [mobile]
  );

  useFrame((state, dt) => {
    const u = material.current.uniforms;
    const m = morph.current;
    // adaptive resolution: if frames are slow, render fewer pixels
    const pf = perf.current;
    pf.frames++; pf.time += dt;
    if (pf.frames === 90) {
      const avg = pf.time / pf.frames;
      if (avg > 1 / 45 && pf.dpr > 0.6) { pf.dpr = Math.max(0.6, pf.dpr - 0.2); setDpr(pf.dpr); }
      pf.frames = 0; pf.time = 0;
    }
    dt = Math.min(dt, 0.05);
    u.uTime.value += dt;
    u.uPixelRatio.value = gl.getPixelRatio();

    // start a new transition when the active section changes
    if (sceneState.target !== m.to) {
      m.from = m.t > 0.5 ? m.to : m.from;
      m.to = sceneState.target;
      m.t = 0;
    }
    m.t = Math.min(1, m.t + dt / 1.4);
    const eased = m.t < 0.5 ? 4 * m.t ** 3 : 1 - (-2 * m.t + 2) ** 3 / 2;
    u.uFrom.value = m.from;
    u.uTo.value = m.to;
    u.uT.value = eased;

    // turbulence follows scroll speed, then calms down
    const turb = Math.min(Math.abs(sceneState.velocity) / 60, 1);
    u.uTurbulence.value = THREE.MathUtils.damp(u.uTurbulence.value, turb, 4, dt);

    // layout of the current shape
    const L = LAYOUT[m.to];
    const tx = mobile ? 0 : L[0];
    const ty = mobile ? 0.6 : L[1];
    const ts = mobile ? L[2] * 0.72 : L[2];
    const ta = mobile ? L[3] * 0.4 : L[3];
    const g = group.current;
    g.position.x = THREE.MathUtils.damp(g.position.x, tx, 2, dt);
    g.position.y = THREE.MathUtils.damp(g.position.y, ty, 2, dt);
    const s = THREE.MathUtils.damp(g.scale.x, ts, 2, dt);
    g.scale.setScalar(s);
    u.uAlpha.value = THREE.MathUtils.damp(u.uAlpha.value, ta, 1.6, dt);

    // rotation: driven by scroll position, plus a slow idle spin and pointer tilt
    const progress = window.scrollY / scrollMax.current;
    const ry = progress * Math.PI * 3 + state.clock.elapsedTime * 0.04;
    g.rotation.y = THREE.MathUtils.damp(g.rotation.y, ry, 3, dt);
    g.rotation.x = THREE.MathUtils.damp(g.rotation.x, sceneState.mouseY * 0.25 + 0.15, 2.5, dt);

    // camera drifts with the pointer for parallax
    camera.position.x = THREE.MathUtils.damp(camera.position.x, sceneState.mouseX * 0.5, 2, dt);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, -sceneState.mouseY * 0.3, 2, dt);
    camera.lookAt(0, 0, 0);
  });

  return (
    <group ref={group}>
      <points geometry={geometry} frustumCulled={false}>
        <shaderMaterial
          ref={material}
          uniforms={uniforms}
          vertexShader={vertexShader}
          fragmentShader={fragmentShader}
          transparent
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </points>
    </group>
  );
}

export default function ParticleScene() {
  const mobile = typeof window !== 'undefined' && window.innerWidth < 900;
  return (
    <div className="scene" aria-hidden="true">
      <Canvas
        camera={{ position: [0, 0, 7], fov: 42 }}
        dpr={[0.75, 1.25]}
        gl={{ antialias: false, alpha: true, powerPreference: 'high-performance' }}
      >
        <Particles count={mobile ? 3000 : 6500} mobile={mobile} />
      </Canvas>
    </div>
  );
}
