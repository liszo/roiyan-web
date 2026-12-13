// The hero story as numbers (MASTER_BRIEF §6 signature 1): progress p ∈ [0, 1]
//   0.00–0.35 scan: a light plane sweeps down the funnel
//   0.35–0.55 leak found: the ring with the gap pulses amber, customers escape through it
//   0.55–0.80 fix: a patch arc grows across the gap, amber resolves into teal
//   0.80–1.00 result: sealed, escaping stops, a calm glow
// Pure functions: shared by the WebGL scene, the HTML stage labels and the poster script.

export const STAGES = [
  { id: "scan", label: "اسکن", from: 0 },
  { id: "leak", label: "نشتی", from: 0.35 },
  { id: "fix", label: "ترمیم", from: 0.55 },
  { id: "result", label: "نتیجه", from: 0.8 },
] as const;

export type StageId = (typeof STAGES)[number]["id"];

const clamp = (v: number, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const ease = (t: number) => t * t * (3 - 2 * t);
const span = (p: number, a: number, b: number) => ease(clamp((p - a) / (b - a)));

/** Funnel geometry shared by the scene. */
export const FUNNEL = {
  top: 1.6,
  bottom: -1.6,
  rings: 7,
  gapRing: 4,
  /** Gap centre angle (radians): front-right as seen by the camera. */
  gapAngle: 0.55,
  gapHalf: 0.42,
  radius(y: number) {
    const t = clamp((y - this.bottom) / (this.top - this.bottom));
    return 0.32 + 1.0 * Math.pow(t, 1.25);
  },
  ringY(i: number) {
    return this.top - 0.1 - (i * (this.top - this.bottom - 0.2)) / (this.rings - 1);
  },
};

export function stageAt(p: number): StageId {
  let id: StageId = "scan";
  for (const s of STAGES) if (p >= s.from) id = s.id;
  return id;
}

/** Scene uniforms for a progress value. */
export function sceneState(p: number) {
  const scan = span(p, 0, 0.35);
  const gapY = FUNNEL.ringY(FUNNEL.gapRing);
  return {
    /** Scan plane height; parks below the funnel once the sweep is done. */
    scanY: p < 0.35 ? FUNNEL.top + 0.2 - scan * (FUNNEL.top - FUNNEL.bottom + 0.4) : FUNNEL.bottom - 0.6,
    scanAlpha: p < 0.3 ? 1 : Math.max(0, 1 - (p - 0.3) * 20),
    /** Amber pulse at the gap: rises when the scan passes the gap, fades as it is fixed. */
    leakGlow: span(p, 0.25, 0.4) * (1 - span(p, 0.6, 0.8)),
    /** Patch arc drawn across the gap (0 → 1). */
    patch: span(p, 0.55, 0.78),
    /** 0 = customers escape, 1 = sealed. */
    seal: span(p, 0.62, 0.85),
    /** Final calm glow. */
    calm: span(p, 0.8, 1),
    gapY,
  };
}
