"use client";
/* eslint-disable react-hooks/immutability -- three.js objects are mutated every frame inside useFrame by design
   (uniforms, draw ranges, rotation); React never renders them, so this is not React state mutation. */

import * as React from "react";
import * as THREE from "three";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { FUNNEL, sceneState, stageAt, type StageId } from "./timeline";

// "Leaky Funnel Scan" (MASTER_BRIEF §6, build pack prompt 4): a funnel of teal ring outlines, customers as
// particles flowing top → bottom, one ring with a gap where customers escape as amber specks. A scan plane
// sweeps down, the leak ignites, a patch arc closes the gap and the escape stops. Our own GLSL; no text in 3D.
// Loaded only through HeroStage (next/dynamic, ssr:false, after first paint, in view, tier-aware).

export type HeroDriver = {
  /** true once the visitor has scrolled: progress follows the scroll instead of the auto-loop. */
  scrolled: boolean;
  /** Scroll progress of the hero, 0–1. */
  scroll: number;
  /** Pointer in -1…1 (desktop parallax); null on touch. */
  pointer: { x: number; y: number } | null;
};

type Props = {
  tier: "low" | "high";
  running: boolean;
  driver: React.RefObject<HeroDriver>;
  onStage?: (s: StageId) => void;
  onReady?: () => void;
  /** Poster mode: a fixed frame (progress, time) and a readable buffer. */
  freeze?: { p: number; time: number };
};

const TEAL = new THREE.Color("#5fd6cc");
const AMBER = new THREE.Color("#ee9a33");
const LOOP_SECONDS = 11;

export default function HeroScene({ tier, running, driver, onStage, onReady, freeze }: Props) {
  return (
    <Canvas
      dpr={freeze ? 1.5 : tier === "high" ? [1, 1.5] : 1}
      frameloop={running || freeze ? "always" : "never"}
      camera={{ position: [0, 1.4, 6.6], fov: 34, near: 0.1, far: 30 }}
      gl={{ antialias: tier === "high", alpha: true, powerPreference: "high-performance", preserveDrawingBuffer: !!freeze }}
      onCreated={({ camera, gl }) => {
        camera.lookAt(0, -0.12, 0);
        gl.setClearColor(0x000000, 0);
      }}
      aria-hidden
    >
      <Funnel tier={tier} driver={driver} onStage={onStage} onReady={onReady} freeze={freeze} />
    </Canvas>
  );
}

function Funnel({ tier, driver, onStage, onReady, freeze }: Omit<Props, "running">) {
  const group = React.useRef<THREE.Group>(null);
  const shown = React.useRef(freeze?.p ?? 0);
  const lastStage = React.useRef<StageId | null>(null);
  const readySent = React.useRef(false);
  const { gl } = useThree();

  const count = tier === "high" ? 2400 : 600;
  const gapY = FUNNEL.ringY(FUNNEL.gapRing);

  const parts = React.useMemo(() => {
    // Rings: plain outlines; the gap ring leaves an arc open.
    const rings = Array.from({ length: FUNNEL.rings }, (_, i) => {
      const y = FUNNEL.ringY(i);
      const r = FUNNEL.radius(y);
      const isGap = i === FUNNEL.gapRing;
      const from = isGap ? FUNNEL.gapAngle + FUNNEL.gapHalf : 0;
      const to = isGap ? FUNNEL.gapAngle - FUNNEL.gapHalf + Math.PI * 2 : Math.PI * 2;
      const pts: THREE.Vector3[] = [];
      const steps = 96;
      for (let s = 0; s <= steps; s++) {
        const a = from + ((to - from) * s) / steps;
        pts.push(new THREE.Vector3(Math.cos(a) * r, y, Math.sin(a) * r));
      }
      const geo = new THREE.BufferGeometry().setFromPoints(pts);
      const mat = new THREE.LineBasicMaterial({
        color: TEAL.clone(),
        transparent: true,
        opacity: 0.35 + 0.35 * (1 - i / FUNNEL.rings),
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      });
      return { line: new THREE.Line(geo, mat), isGap };
    });

    // Patch arc across the gap (drawn progressively).
    const r = FUNNEL.radius(gapY);
    const patchPts: THREE.Vector3[] = [];
    const patchSteps = 40;
    for (let s = 0; s <= patchSteps; s++) {
      const a = FUNNEL.gapAngle - FUNNEL.gapHalf + (2 * FUNNEL.gapHalf * s) / patchSteps;
      patchPts.push(new THREE.Vector3(Math.cos(a) * r, gapY, Math.sin(a) * r));
    }
    const patchGeo = new THREE.BufferGeometry().setFromPoints(patchPts);
    patchGeo.setDrawRange(0, 0);
    const patchMat = new THREE.LineBasicMaterial({ color: AMBER.clone(), transparent: true, opacity: 1, blending: THREE.AdditiveBlending, depthWrite: false });
    const patch = new THREE.Line(patchGeo, patchMat);

    // Customers: one point each, positioned in the vertex shader.
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    const speed = new Float32Array(count);
    const phase = new Float32Array(count);
    const angle = new Float32Array(count);
    const leak = new Float32Array(count);
    const jit = new Float32Array(count);
    // Deterministic pseudo-random (the poster must match the live scene).
    const rnd = seededRandom(7);
    for (let i = 0; i < count; i++) {
      speed[i] = 0.75 + rnd() * 0.55;
      phase[i] = rnd();
      angle[i] = rnd() * Math.PI * 2;
      leak[i] = rnd() < 0.16 ? 1 : 0;
      jit[i] = rnd();
    }
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    geo.setAttribute("aSpeed", new THREE.BufferAttribute(speed, 1));
    geo.setAttribute("aPhase", new THREE.BufferAttribute(phase, 1));
    geo.setAttribute("aAngle", new THREE.BufferAttribute(angle, 1));
    geo.setAttribute("aLeak", new THREE.BufferAttribute(leak, 1));
    geo.setAttribute("aJit", new THREE.BufferAttribute(jit, 1));
    geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 6);
    const mat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: {
        uTime: { value: 0 },
        uSeal: { value: 0 },
        uScanY: { value: 10 },
        uCalm: { value: 0 },
        uPixelRatio: { value: 1 },
        uSize: { value: tier === "high" ? 22 : 30 },
        uGapAngle: { value: FUNNEL.gapAngle },
        uGapY: { value: gapY },
        uTop: { value: FUNNEL.top },
        uBottom: { value: FUNNEL.bottom },
      },
      vertexShader: PARTICLE_VS,
      fragmentShader: PARTICLE_FS,
    });
    const points = new THREE.Points(geo, mat);
    points.frustumCulled = false;

    // Scan plane: a horizontal disc with a bright rim.
    const scanGeo = new THREE.CircleGeometry(2.0, 96);
    scanGeo.rotateX(-Math.PI / 2);
    const scanMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      side: THREE.DoubleSide,
      uniforms: { uAlpha: { value: 0 } },
      vertexShader: "varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }",
      fragmentShader: SCAN_FS,
    });
    const scan = new THREE.Mesh(scanGeo, scanMat);

    // Glow at the gap: amber while leaking, teal and calm once sealed.
    const glowGeo = new THREE.BufferGeometry();
    glowGeo.setAttribute("position", new THREE.BufferAttribute(new Float32Array([Math.cos(FUNNEL.gapAngle) * r, gapY, Math.sin(FUNNEL.gapAngle) * r]), 3));
    const glowMat = new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
      uniforms: { uColor: { value: AMBER.clone() }, uAlpha: { value: 0 }, uSize: { value: 0 }, uPixelRatio: { value: 1 } },
      vertexShader: GLOW_VS,
      fragmentShader: GLOW_FS,
    });
    const glow = new THREE.Points(glowGeo, glowMat);
    glow.frustumCulled = false;

    return { rings, patch, patchSteps, points, scan, glow };
  }, [count, gapY, tier]);

  // Free GPU memory when the hero unmounts (MASTER_BRIEF §8).
  React.useEffect(() => {
    return () => {
      for (const { line } of parts.rings) {
        line.geometry.dispose();
        (line.material as THREE.Material).dispose();
      }
      for (const o of [parts.patch, parts.points, parts.scan, parts.glow]) {
        o.geometry.dispose();
        (o.material as THREE.Material).dispose();
      }
    };
  }, [parts]);

  useFrame((state, dt) => {
    const d = driver.current;
    const elapsed = freeze ? freeze.time : state.clock.elapsedTime;

    // Progress: the scroll when the visitor scrolls, otherwise a gentle loop.
    let target = freeze ? freeze.p : d?.scrolled ? d.scroll : (elapsed % LOOP_SECONDS) / LOOP_SECONDS;
    target = Math.min(1, Math.max(0, target));
    if (freeze || Math.abs(target - shown.current) > 0.5) shown.current = target;
    else shown.current += (target - shown.current) * Math.min(1, dt * 5);
    const p = shown.current;
    const s = sceneState(p);

    const pr = gl.getPixelRatio();
    const pm = parts.points.material as THREE.ShaderMaterial;
    pm.uniforms.uTime.value = elapsed * 0.085;
    pm.uniforms.uSeal.value = s.seal;
    pm.uniforms.uScanY.value = s.scanY;
    pm.uniforms.uCalm.value = s.calm;
    pm.uniforms.uPixelRatio.value = pr;

    parts.scan.position.y = s.scanY;
    // The scan disc hugs the funnel at its height (geometry radius is 2.0).
    const sr = (FUNNEL.radius(Math.min(FUNNEL.top, Math.max(FUNNEL.bottom, s.scanY))) + 0.3) / 2.0;
    parts.scan.scale.set(sr, 1, sr);
    parts.scan.visible = s.scanAlpha > 0.01;
    (parts.scan.material as THREE.ShaderMaterial).uniforms.uAlpha.value = s.scanAlpha;

    const patchMat = parts.patch.material as THREE.LineBasicMaterial;
    parts.patch.geometry.setDrawRange(0, Math.round(s.patch * (parts.patchSteps + 1)));
    patchMat.color.copy(AMBER).lerp(TEAL, s.seal);

    for (const { line, isGap } of parts.rings) {
      if (!isGap) continue;
      (line.material as THREE.LineBasicMaterial).color.copy(TEAL).lerp(AMBER, s.leakGlow * 0.9);
    }

    const gm = parts.glow.material as THREE.ShaderMaterial;
    const pulse = 0.75 + 0.25 * Math.sin(elapsed * 5);
    gm.uniforms.uColor.value.copy(AMBER).lerp(TEAL, s.seal);
    gm.uniforms.uAlpha.value = Math.max(s.leakGlow * pulse, s.calm * 0.55);
    gm.uniforms.uSize.value = 120 + 140 * Math.max(s.leakGlow, s.calm * 0.8);
    gm.uniforms.uPixelRatio.value = pr;

    // Desktop: a little parallax toward the pointer; otherwise a slow breathing turn.
    if (group.current) {
      const ptr = d?.pointer;
      const ry = (ptr ? ptr.x * 0.22 : 0) + Math.sin(elapsed * 0.25) * 0.08;
      const rx = ptr ? -ptr.y * 0.06 : 0;
      group.current.rotation.y += (ry - group.current.rotation.y) * Math.min(1, dt * 3);
      group.current.rotation.x += (rx - group.current.rotation.x) * Math.min(1, dt * 3);
    }

    const stage = stageAt(p);
    if (stage !== lastStage.current) {
      lastStage.current = stage;
      onStage?.(stage);
    }
    if (!readySent.current) {
      readySent.current = true;
      onReady?.();
    }
  });

  return (
    <group ref={group} position={[0, -0.05, 0]}>
      {parts.rings.map(({ line }, i) => (
        <primitive key={i} object={line} />
      ))}
      <primitive object={parts.patch} />
      <primitive object={parts.scan} />
      <primitive object={parts.points} />
      <primitive object={parts.glow} />
    </group>
  );
}

/** Park–Miller generator: the same particles every time, so the poster matches the live scene. */
function seededRandom(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return (state - 1) / 2147483646;
  };
}

const PARTICLE_VS = /* glsl */ `
attribute float aSpeed;
attribute float aPhase;
attribute float aAngle;
attribute float aLeak;
attribute float aJit;
uniform float uTime;
uniform float uSeal;
uniform float uScanY;
uniform float uCalm;
uniform float uPixelRatio;
uniform float uSize;
uniform float uGapAngle;
uniform float uGapY;
uniform float uTop;
uniform float uBottom;
varying vec3 vColor;
varying float vAlpha;

float radiusAt(float y) {
  float t = clamp((y - uBottom) / (uTop - uBottom), 0.0, 1.0);
  return 0.32 + 1.0 * pow(t, 1.25);
}

void main() {
  float yTop = uTop + 0.15;
  float yBottom = uBottom - 0.1;
  float t = fract(uTime * aSpeed + aPhase);
  float y = mix(yTop, yBottom, t);
  float r = radiusAt(y) * (0.84 + 0.13 * aJit);

  // Leaking customers: drift to the gap, then leave through it — until the gap is sealed.
  float esc = aLeak * (1.0 - uSeal);
  float gapT = (yTop - uGapY) / (yTop - yBottom);
  float toward = smoothstep(gapT - 0.2, gapT, t) * esc;
  float ang = aAngle + t * 3.0;
  float d = atan(sin(uGapAngle - ang), cos(uGapAngle - ang));
  ang += d * toward;
  vec3 pos = vec3(cos(ang) * r, y, sin(ang) * r);

  float outward = smoothstep(gapT, gapT + 0.32, t) * esc;
  vec2 dir = vec2(cos(uGapAngle), sin(uGapAngle));
  pos.y = mix(pos.y, uGapY - 0.25 * outward, outward);
  pos.xz += dir * outward * (0.3 + 2.4 * outward);
  pos.y -= outward * outward * 0.8;

  vec4 mv = modelViewMatrix * vec4(pos, 1.0);
  gl_Position = projectionMatrix * mv;

  float near = 1.0 - smoothstep(0.0, 0.2, abs(y - uScanY));
  vec3 teal = vec3(0.37, 0.84, 0.79);
  vec3 amber = vec3(0.95, 0.62, 0.2);
  vColor = mix(teal, amber, clamp(outward * 1.5 + toward * 0.35, 0.0, 1.0)) * (0.9 + near * 1.3 + uCalm * 0.2);
  vAlpha = smoothstep(0.0, 0.06, t) * (1.0 - smoothstep(0.92, 1.0, t)) * (1.0 - smoothstep(0.55, 1.0, outward));
  gl_PointSize = uSize * uPixelRatio * (1.0 + near * 0.7) / -mv.z;
}
`;

const PARTICLE_FS = /* glsl */ `
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = smoothstep(0.5, 0.04, d);
  gl_FragColor = vec4(vColor, a * vAlpha * 0.85);
}
`;

const SCAN_FS = /* glsl */ `
varying vec2 vUv;
uniform float uAlpha;
void main() {
  float d = length(vUv - 0.5) * 2.0;
  float rim = smoothstep(0.78, 0.97, d) * (1.0 - smoothstep(0.97, 1.0, d));
  float fill = (1.0 - d) * 0.05;
  gl_FragColor = vec4(vec3(0.56, 0.9, 0.86), (rim * 0.75 + fill) * uAlpha);
}
`;

const GLOW_VS = /* glsl */ `
uniform float uSize;
uniform float uPixelRatio;
void main() {
  vec4 mv = modelViewMatrix * vec4(position, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = uSize * uPixelRatio / -mv.z;
}
`;

const GLOW_FS = /* glsl */ `
uniform vec3 uColor;
uniform float uAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float a = pow(smoothstep(0.5, 0.0, d), 2.2);
  gl_FragColor = vec4(uColor, a * uAlpha);
}
`;
