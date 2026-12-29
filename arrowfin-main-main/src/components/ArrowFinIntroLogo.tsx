import { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import arrowFinAfOnly from '@/assets/arrow-fin-af-only.png';
import arrowFinArrowOnly from '@/assets/arrow-fin-arrow-only.png';
import arrowFinLogo from '@/assets/arrow-fin-logo.png';

interface ArrowFinIntroLogoProps {
  fadingOut?: boolean;
}

type Point = [number, number];
type CubicBezier = [Point, Point, Point, Point];

// Matched cubic Bezier frames: unmistakable crisp Tick (✓) -> fluid sweep -> exact pixel-aligned arrow-fin-arrow-only.png shaft
const LEFT_FRAMES: CubicBezier[] = [
  [[278, 564], [330, 612], [384, 660], [438, 708]],
  [[266, 598], [336, 632], [408, 656], [482, 676]],
  [[254, 634], [342, 648], [432, 648], [524, 636]],
  [[242, 666], [350, 658], [462, 636], [574, 602]],
  [[232, 690], [358, 662], [492, 624], [620, 573]],
];

const RIGHT_FRAMES: CubicBezier[] = [
  [[438, 708], [528, 628], [618, 548], [708, 468]],
  [[482, 676], [576, 606], [674, 532], [774, 452]],
  [[524, 636], [630, 580], [738, 506], [844, 422]],
  [[574, 602], [692, 546], [806, 468], [912, 386]],
  [[620, 573], [742, 524], [858, 450], [968, 358]],
];

// Measured centerline coordinates matching arrow-fin-arrow-only.png (1536x1024)
const ARROWHEAD_APEX: Point = [1022, 314];
const ARROWHEAD_LEFT_WING: Point = [842, 354];
const ARROWHEAD_RIGHT_WING: Point = [956, 480];

// Sleek curved travel path offsets guiding the emerging arrow into the AF channel (0, 0)
const TRAVEL_PATH: CubicBezier = [
  [-395, 224],
  [-260, 212],
  [-96, 18],
  [0, 0],
];

// Deterministic subtle spark specs spawned along the rocket's curved travel path
const SPARK_SPECS = [
  { spawnT: 0.14, life: 0.34, driftX: -26, driftY: 30, size: 3.4, color: '#FFF5D6' },
  { spawnT: 0.21, life: 0.36, driftX: -14, driftY: -22, size: 2.6, color: '#FFD24C' },
  { spawnT: 0.29, life: 0.38, driftX: -34, driftY: 18, size: 4.1, color: '#FFFDF2' },
  { spawnT: 0.36, life: 0.34, driftX: -18, driftY: 36, size: 2.4, color: '#FDB501' },
  { spawnT: 0.43, life: 0.38, driftX: -28, driftY: -26, size: 3.6, color: '#FFD24C' },
  { spawnT: 0.51, life: 0.35, driftX: -38, driftY: 14, size: 2.8, color: '#FFF5D6' },
  { spawnT: 0.58, life: 0.34, driftX: -16, driftY: 32, size: 3.8, color: '#FFFDF2' },
  { spawnT: 0.65, life: 0.32, driftX: -30, driftY: -18, size: 2.5, color: '#FFD24C' },
  { spawnT: 0.72, life: 0.28, driftX: -22, driftY: 24, size: 3.1, color: '#FFF5D6' },
  { spawnT: 0.79, life: 0.24, driftX: -18, driftY: -14, size: 2.2, color: '#FDB501' },
] as const;

function clamp01(t: number): number {
  return Math.max(0, Math.min(1, t));
}

function progressBetween(nowSec: number, start: number, end: number): number {
  return clamp01((nowSec - start) / (end - start));
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function solveCubicBezier(x1: number, y1: number, x2: number, y2: number, x: number): number {
  if (x <= 0) return 0;
  if (x >= 1) return 1;

  let lo = 0;
  let hi = 1;
  let t = x;
  for (let i = 0; i < 12; i++) {
    const inv = 1 - t;
    const bx = 3 * inv * inv * t * x1 + 3 * inv * t * t * x2 + t * t * t;
    if (Math.abs(bx - x) < 1e-4) break;
    if (bx < x) lo = t;
    else hi = t;
    t = 0.5 * (lo + hi);
  }
  const inv = 1 - t;
  return 3 * inv * inv * t * y1 + 3 * inv * t * t * y2 + t * t * t;
}

const easeOutPremium = (t: number) => solveCubicBezier(0.22, 1, 0.36, 1, clamp01(t));
const easeInOutPremium = (t: number) => solveCubicBezier(0.45, 0, 0.2, 1, clamp01(t));
const easeMorph = (t: number) => solveCubicBezier(0.32, 0.0, 0.14, 1.0, clamp01(t));
const easeRocketLaunch = (t: number) => solveCubicBezier(0.55, 0.0, 0.18, 1.0, clamp01(t));

// Dynamic rocket journey timing: brisk launch acceleration -> poised mid-curve glide -> smooth arrival deceleration
function easeRocketJourney(t: number): number {
  const x = clamp01(t);
  const base = easeRocketLaunch(x);
  const glideMod = Math.sin(x * Math.PI * 2) * 0.022 * Math.sin(x * Math.PI);
  return clamp01(base + glideMod);
}

function catmullRom(p0: number, p1: number, p2: number, p3: number, t: number): number {
  const t2 = t * t;
  const t3 = t2 * t;
  return (
    0.5 *
    (2 * p1 +
      (-p0 + p2) * t +
      (2 * p0 - 5 * p1 + 4 * p2 - p3) * t2 +
      (-p0 + 3 * p1 - 3 * p2 + p3) * t3)
  );
}

function samplePoint(frames: CubicBezier[], pointIndex: number, progress: number): Point {
  const t = clamp01(progress);
  const segments = frames.length - 1;
  const scaled = t * segments;
  const i = Math.min(segments - 1, Math.floor(scaled));
  const localT = scaled - i;

  const p0 = frames[Math.max(0, i - 1)][pointIndex];
  const p1 = frames[i][pointIndex];
  const p2 = frames[i + 1][pointIndex];
  const p3 = frames[Math.min(segments, i + 2)][pointIndex];

  return [
    catmullRom(p0[0], p1[0], p2[0], p3[0], localT),
    catmullRom(p0[1], p1[1], p2[1], p3[1], localT),
  ];
}

function sampleCubic(frames: CubicBezier[], progress: number): CubicBezier {
  return [
    samplePoint(frames, 0, progress),
    samplePoint(frames, 1, progress),
    samplePoint(frames, 2, progress),
    samplePoint(frames, 3, progress),
  ];
}

function toPathD([p0, p1, p2, p3]: CubicBezier): string {
  return `M ${p0[0].toFixed(2)} ${p0[1].toFixed(2)} C ${p1[0].toFixed(2)} ${p1[1].toFixed(2)} ${p2[0].toFixed(2)} ${p2[1].toFixed(2)} ${p3[0].toFixed(2)} ${p3[1].toFixed(2)}`;
}

function evalCubicPoint([p0, p1, p2, p3]: CubicBezier, t: number): Point {
  const u = 1 - t;
  return [
    u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
    u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1],
  ];
}

export function ArrowFinIntroLogo({ fadingOut = false }: ArrowFinIntroLogoProps) {
  const svgArrowLayerRef = useRef<SVGSVGElement | null>(null);
  const arrowGroupRef = useRef<SVGGElement | null>(null);
  const motionBlurRef = useRef<SVGFEGaussianBlurElement | null>(null);

  const leftPathRef = useRef<SVGPathElement | null>(null);
  const rightPathRef = useRef<SVGPathElement | null>(null);
  const headPathRef = useRef<SVGPathElement | null>(null);

  const glowGroupRef = useRef<SVGGElement | null>(null);
  const glowLeftRef = useRef<SVGPathElement | null>(null);
  const glowRightRef = useRef<SVGPathElement | null>(null);
  const glowHeadRef = useRef<SVGPathElement | null>(null);

  const trail1GroupRef = useRef<SVGGElement | null>(null);
  const trail1LeftRef = useRef<SVGPathElement | null>(null);
  const trail1RightRef = useRef<SVGPathElement | null>(null);

  const trail2GroupRef = useRef<SVGGElement | null>(null);
  const trail2LeftRef = useRef<SVGPathElement | null>(null);
  const trail2RightRef = useRef<SVGPathElement | null>(null);

  const trail3GroupRef = useRef<SVGGElement | null>(null);
  const trail3LeftRef = useRef<SVGPathElement | null>(null);
  const trail3RightRef = useRef<SVGPathElement | null>(null);

  const travelStreakRef = useRef<SVGGElement | null>(null);
  const trailRibbonRef = useRef<SVGPathElement | null>(null);
  const trailRibbonGlowRef = useRef<SVGPathElement | null>(null);
  const trailFilamentRef = useRef<SVGPathElement | null>(null);
  const trailGradRef = useRef<SVGLinearGradientElement | null>(null);
  const sparkRefs = useRef<Array<SVGCircleElement | null>>([]);
  const rocketDetailRef = useRef<SVGGElement | null>(null);
  const rocketPlumeRef = useRef<SVGGElement | null>(null);
  const plumeOuterRef = useRef<SVGPathElement | null>(null);
  const plumeCoreRef = useRef<SVGPathElement | null>(null);
  const impactRingRef = useRef<SVGCircleElement | null>(null);
  const tipSparkRef = useRef<SVGCircleElement | null>(null);
  const tipHaloRef = useRef<SVGCircleElement | null>(null);

  const afMonogramRef = useRef<HTMLImageElement | null>(null);
  const officialArrowRef = useRef<HTMLImageElement | null>(null);
  const completeLogoRef = useRef<HTMLImageElement | null>(null);
  const finalAuraRef = useRef<HTMLDivElement | null>(null);
  const finalSheenRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const applyFrame = (elapsed: number) => {
      // STAGE 1 (0.00s - 1.75s): Slow, deliberate Tick (✓) stroke-by-stroke draw
      const leftDraw = easeInOutPremium(progressBetween(elapsed, 0.0, 0.72));
      const rightDraw = easeInOutPremium(progressBetween(elapsed, 0.62, 1.75));

      // Clear hold (1.75s - 2.16s) so the completed Tick stays unmistakably visible
      // STAGE 2 (2.16s - 2.98s): Continuous Tick -> long sleek Arrow morph
      const morphT = easeMorph(progressBetween(elapsed, 2.16, 2.98));
      // Arrowhead extends from shaft tip and blooms into sharp symmetric wings
      const headT = easeOutPremium(progressBetween(elapsed, 2.68, 3.06));

      // STAGE 3 (2.84s - 4.34s): Rocket-arrow accelerates diagonally toward the AF monogram
      // STAGE 4 (3.42s - 4.44s): Rocket glides directly into AF monogram cutout & merges seamlessly
      const rawTravelT = progressBetween(elapsed, 2.84, 4.34);
      const travelT = easeRocketJourney(rawTravelT);
      const blurEnvelope = Math.sin(progressBetween(elapsed, 2.96, 4.18) * Math.PI);

      // Rocket-style aerodynamic details (sleek nose cone + minimal swept fins)
      const rocketIn = easeOutPremium(progressBetween(elapsed, 2.62, 3.0));
      const rocketOut = 1 - easeInOutPremium(progressBetween(elapsed, 4.02, 4.38));
      const rocketAlpha = rocketIn * rocketOut;

      // Subtle ignition flame plume active strictly during diagonal acceleration
      const plumeIn = easeOutPremium(progressBetween(elapsed, 2.78, 3.06));
      const plumeOut = 1 - easeInOutPremium(progressBetween(elapsed, 3.98, 4.34));
      const plumeAlpha = plumeIn * plumeOut;

      // Compute primary morphed Bezier paths
      const leftD = toPathD(sampleCubic(LEFT_FRAMES, morphT));
      const rightD = toPathD(sampleCubic(RIGHT_FRAMES, morphT));

      // Seamless live arrowhead blooming directly from the extending shaft tip
      const liveTip = samplePoint(RIGHT_FRAMES, 3, morphT);
      const apexX = lerp(liveTip[0], ARROWHEAD_APEX[0], Math.min(1, headT * 1.14));
      const apexY = lerp(liveTip[1], ARROWHEAD_APEX[1], Math.min(1, headT * 1.14));
      const wingT = clamp01((headT - 0.08) / 0.92);
      const lx = lerp(apexX, ARROWHEAD_LEFT_WING[0], wingT);
      const ly = lerp(apexY, ARROWHEAD_LEFT_WING[1], wingT);
      const rx = lerp(apexX, ARROWHEAD_RIGHT_WING[0], wingT);
      const ry = lerp(apexY, ARROWHEAD_RIGHT_WING[1], wingT);
      const headD = `M ${lx.toFixed(2)} ${ly.toFixed(2)} L ${apexX.toFixed(2)} ${apexY.toFixed(2)} L ${rx.toFixed(2)} ${ry.toFixed(2)}`;
      const headOpacity = clamp01(headT / 0.14);

      // Cross-dissolve from SVG vector arrow -> real beveled arrow-fin-arrow-only.png -> complete arrow-fin-logo.png
      const svgToOfficial = easeInOutPremium(progressBetween(elapsed, 4.14, 4.48));
      const afReveal = easeInOutPremium(progressBetween(elapsed, 3.12, 4.08));
      const completeReveal = easeInOutPremium(progressBetween(elapsed, 4.36, 4.86));

      // Keep the tick stroke bold and unmistakable during draw & hold, easing smoothly back to shaft width on morph
      const tickStrokeW = lerp(58, 50, morphT);
      const glowStrokeW = lerp(64, 56, morphT);

      // SVG primary stroke paths
      if (leftPathRef.current) {
        leftPathRef.current.setAttribute('d', leftD);
        leftPathRef.current.setAttribute('stroke-width', tickStrokeW.toFixed(1));
        leftPathRef.current.setAttribute('stroke-dashoffset', (1 - leftDraw).toFixed(4));
        leftPathRef.current.setAttribute('opacity', leftDraw > 0.001 ? '1' : '0');
      }
      if (rightPathRef.current) {
        rightPathRef.current.setAttribute('d', rightD);
        rightPathRef.current.setAttribute('stroke-width', tickStrokeW.toFixed(1));
        rightPathRef.current.setAttribute('stroke-dashoffset', (1 - rightDraw).toFixed(4));
        rightPathRef.current.setAttribute('opacity', rightDraw > 0.001 ? '1' : '0');
      }
      if (headPathRef.current) {
        headPathRef.current.setAttribute('d', headD);
        headPathRef.current.setAttribute('opacity', headOpacity.toFixed(3));
      }

      // Soft ambient glow behind the active stroke
      const glowMorph = Math.sin(morphT * Math.PI) * 0.42;
      const glowTravel = blurEnvelope * 0.24;
      const glowOpacity = Math.min(0.66, 0.14 + rightDraw * 0.18 + glowMorph + glowTravel);
      if (glowGroupRef.current) {
        glowGroupRef.current.setAttribute('opacity', glowOpacity.toFixed(3));
      }
      if (glowLeftRef.current) {
        glowLeftRef.current.setAttribute('d', leftD);
        glowLeftRef.current.setAttribute('stroke-width', glowStrokeW.toFixed(1));
        glowLeftRef.current.setAttribute('stroke-dashoffset', (1 - leftDraw).toFixed(4));
        glowLeftRef.current.setAttribute('opacity', leftDraw > 0.001 ? '1' : '0');
      }
      if (glowRightRef.current) {
        glowRightRef.current.setAttribute('d', rightD);
        glowRightRef.current.setAttribute('stroke-width', glowStrokeW.toFixed(1));
        glowRightRef.current.setAttribute('stroke-dashoffset', (1 - rightDraw).toFixed(4));
        glowRightRef.current.setAttribute('opacity', rightDraw > 0.001 ? '1' : '0');
      }
      if (glowHeadRef.current) {
        glowHeadRef.current.setAttribute('d', headD);
        glowHeadRef.current.setAttribute('opacity', headOpacity.toFixed(3));
      }

      // 3 tapered motion trails strictly during the Tick -> Arrow morph
      const trailEnvelope = Math.sin(morphT * Math.PI);
      const trailConfigs = [
        { lag: 0.07, peak: 0.4, group: trail1GroupRef, left: trail1LeftRef, right: trail1RightRef },
        { lag: 0.145, peak: 0.22, group: trail2GroupRef, left: trail2LeftRef, right: trail2RightRef },
        { lag: 0.22, peak: 0.11, group: trail3GroupRef, left: trail3LeftRef, right: trail3RightRef },
      ];
      for (const tc of trailConfigs) {
        const tm = clamp01(morphT - tc.lag);
        const opacity = morphT <= 0.005 || morphT >= 0.998 ? 0 : trailEnvelope * tc.peak;
        if (tc.group.current) tc.group.current.setAttribute('opacity', opacity.toFixed(3));
        if (opacity > 0.001) {
          if (tc.left.current) tc.left.current.setAttribute('d', toPathD(sampleCubic(LEFT_FRAMES, tm)));
          if (tc.right.current) tc.right.current.setAttribute('d', toPathD(sampleCubic(RIGHT_FRAMES, tm)));
        }
      }

      // Subtle rocket nose cone + sleek swept fins emerging from shaft and retracting cleanly at merge
      if (rocketDetailRef.current) {
        rocketDetailRef.current.setAttribute('opacity', rocketAlpha.toFixed(3));
      }

      // Subtle corporate-grade golden flame plume behind rocket tail along shaft tangent
      if (rocketPlumeRef.current && plumeOuterRef.current && plumeCoreRef.current) {
        rocketPlumeRef.current.setAttribute('opacity', plumeAlpha.toFixed(3));
        if (plumeAlpha > 0.005) {
          // Tail tangent pointing backward along LEFT_FRAMES[4]: [-0.9762, 0.2169]
          const shimmer = Math.sin(elapsed * 32) * 10 + Math.sin(elapsed * 19) * 6;
          const thrustBoost = Math.sin(progressBetween(elapsed, 2.84, 4.15) * Math.PI);
          const outerLen = 110 + thrustBoost * 92 + shimmer;
          const coreLen = 58 + thrustBoost * 54 + shimmer * 0.55;
          const bx = -0.9762;
          const by = 0.2169;
          const nx = 0.2169;
          const ny = 0.9762;
          const tx0 = 232;
          const ty0 = 690;

          const makePlume = (len: number, halfW: number) => {
            const w1x = tx0 + nx * halfW;
            const w1y = ty0 + ny * halfW;
            const w2x = tx0 - nx * halfW;
            const w2y = ty0 - ny * halfW;
            const tipX = tx0 + bx * len;
            const tipY = ty0 + by * len;
            const c1x = tx0 + bx * (len * 0.42) + nx * (halfW * 0.7);
            const c1y = ty0 + by * (len * 0.42) + ny * (halfW * 0.7);
            const c2x = tx0 + bx * (len * 0.42) - nx * (halfW * 0.7);
            const c2y = ty0 + by * (len * 0.42) - ny * (halfW * 0.7);
            return `M ${w1x.toFixed(1)} ${w1y.toFixed(1)} Q ${c1x.toFixed(1)} ${c1y.toFixed(1)} ${tipX.toFixed(1)} ${tipY.toFixed(1)} Q ${c2x.toFixed(1)} ${c2y.toFixed(1)} ${w2x.toFixed(1)} ${w2y.toFixed(1)} Z`;
          };

          plumeOuterRef.current.setAttribute('d', makePlume(outerLen, 20));
          plumeCoreRef.current.setAttribute('d', makePlume(coreLen, 10));
        }
      }

      // Directional motion blur + ghost speed streak during Stage 3 rocket travel
      if (motionBlurRef.current) {
        const bx = blurEnvelope * 5.8;
        const by = blurEnvelope * 2.9;
        motionBlurRef.current.setAttribute('stdDeviation', `${bx.toFixed(2)} ${by.toFixed(2)}`);
      }
      if (travelStreakRef.current) {
        travelStreakRef.current.setAttribute('opacity', (blurEnvelope * 0.36).toFixed(3));
      }

      // Curved travel path from lower-left emerging position straight into exact AF cutout (0, 0, scale 1)
      const [tx, ty] = evalCubicPoint(TRAVEL_PATH, travelT);
      const ts = lerp(0.76, 1, travelT);
      const bankAngle = Math.sin(travelT * Math.PI) * -6.5 * (1 - travelT * 0.55);
      if (arrowGroupRef.current) {
        arrowGroupRef.current.setAttribute(
          'transform',
          `translate(${tx.toFixed(2)} ${ty.toFixed(2)}) translate(620 520) rotate(${bankAngle.toFixed(2)}) scale(${ts.toFixed(4)}) translate(-620 -520)`
        );
      }

      // World-space tail position helper shared by the glowing trail ribbon & subtle travel sparks
      const tailLocal = samplePoint(LEFT_FRAMES, 0, morphT);
      const worldTailAt = (t: number): Point => {
        const [ox, oy] = evalCubicPoint(TRAVEL_PATH, t);
        const sc = lerp(0.76, 1, t);
        const rad = (Math.sin(t * Math.PI) * -6.5 * (1 - t * 0.55) * Math.PI) / 180;
        const dx = tailLocal[0] - 620;
        const dy = tailLocal[1] - 520;
        const rx = dx * Math.cos(rad) - dy * Math.sin(rad);
        const ry = dx * Math.sin(rad) + dy * Math.cos(rad);
        return [620 + rx * sc + ox, 520 + ry * sc + oy];
      };

      // Continuous glowing ribbon trail + fine luminous core filament tracing the rocket's curved path
      const trailWindow = 0.68;
      const trailFadeOut = 1 - easeInOutPremium(progressBetween(elapsed, 4.0, 4.48));
      const trailFadeIn = easeOutPremium(progressBetween(elapsed, 2.84, 3.12));
      const ribbonOpacity = trailFadeIn * trailFadeOut;
      if (trailRibbonRef.current && trailRibbonGlowRef.current) {
        if (ribbonOpacity <= 0.005 || travelT <= 0.01) {
          trailRibbonRef.current.setAttribute('opacity', '0');
          trailRibbonGlowRef.current.setAttribute('opacity', '0');
          if (trailFilamentRef.current) trailFilamentRef.current.setAttribute('opacity', '0');
        } else {
          const tStart = Math.max(0, travelT - trailWindow);
          const steps = 22;
          const pts: Point[] = [];
          for (let i = 0; i <= steps; i++) {
            pts.push(worldTailAt(lerp(tStart, travelT, i / steps)));
          }
          const ribbonD = pts
            .map(([px, py], i) => `${i === 0 ? 'M' : 'L'} ${px.toFixed(1)} ${py.toFixed(1)}`)
            .join(' ');
          const [sx, sy] = pts[0];
          const [ex, ey] = pts[pts.length - 1];

          if (trailGradRef.current) {
            trailGradRef.current.setAttribute('x1', sx.toFixed(1));
            trailGradRef.current.setAttribute('y1', sy.toFixed(1));
            trailGradRef.current.setAttribute('x2', ex.toFixed(1));
            trailGradRef.current.setAttribute('y2', ey.toFixed(1));
          }
          trailRibbonRef.current.setAttribute('d', ribbonD);
          trailRibbonRef.current.setAttribute('opacity', (ribbonOpacity * 0.78).toFixed(3));
          trailRibbonGlowRef.current.setAttribute('d', ribbonD);
          trailRibbonGlowRef.current.setAttribute('opacity', (ribbonOpacity * 0.5).toFixed(3));
          if (trailFilamentRef.current) {
            trailFilamentRef.current.setAttribute('d', ribbonD);
            trailFilamentRef.current.setAttribute('opacity', (ribbonOpacity * 0.62).toFixed(3));
          }
        }
      }

      // Small, subtle golden particle sparks drifting off the rocket's flight path
      const sparkGlobalFade = 1 - easeInOutPremium(progressBetween(elapsed, 4.08, 4.44));
      SPARK_SPECS.forEach((spec, idx) => {
        const el = sparkRefs.current[idx];
        if (!el) return;
        const local = (rawTravelT - spec.spawnT) / spec.life;
        if (local <= 0 || local >= 1 || sparkGlobalFade <= 0.01) {
          el.setAttribute('opacity', '0');
          return;
        }
        const [bx, by] = worldTailAt(easeRocketJourney(spec.spawnT));
        const driftEase = easeOutPremium(local);
        const px = bx + spec.driftX * driftEase;
        const py = by + spec.driftY * driftEase;
        const op = Math.sin(local * Math.PI) * 0.85 * sparkGlobalFade;
        const rad = spec.size * (0.65 + 0.55 * (1 - local));
        el.setAttribute('cx', px.toFixed(1));
        el.setAttribute('cy', py.toFixed(1));
        el.setAttribute('r', rad.toFixed(2));
        el.setAttribute('opacity', op.toFixed(3));
      });

      // Fade SVG arrow smoothly into the genuine official beveled arrow asset
      if (svgArrowLayerRef.current) {
        const svgOpacity = 1 - svgToOfficial;
        svgArrowLayerRef.current.style.opacity = svgOpacity.toFixed(3);
      }

      // Leading luminous tip spark guiding draw -> morph -> apex lock
      if (tipSparkRef.current) {
        let sx: number;
        let sy: number;
        let sOp = 0;

        if (leftDraw < 0.999) {
          [sx, sy] = evalCubicPoint(LEFT_FRAMES[0], leftDraw);
          sOp = clamp01(leftDraw / 0.14) * 0.88;
        } else if (rightDraw < 0.999) {
          [sx, sy] = evalCubicPoint(RIGHT_FRAMES[0], rightDraw);
          sOp = 0.92;
        } else {
          sx = apexX;
          sy = apexY;
          sOp = headT < 1 ? 0.92 * (1 - clamp01((headT - 0.55) / 0.45)) : blurEnvelope * 0.55;
        }

        tipSparkRef.current.setAttribute('cx', sx.toFixed(2));
        tipSparkRef.current.setAttribute('cy', sy.toFixed(2));
        tipSparkRef.current.setAttribute('opacity', sOp.toFixed(3));
      }

      // Subtle apex lock halo & expanding impact ring right as arrow integrates into AF
      if (tipHaloRef.current) {
        const flareT = progressBetween(elapsed, 4.22, 4.92);
        const flareOpacity = flareT <= 0 || flareT >= 1 ? 0 : Math.sin(flareT * Math.PI) * 0.72;
        const flareRadius = lerp(24, 132, easeOutPremium(flareT));
        tipHaloRef.current.setAttribute('r', flareRadius.toFixed(1));
        tipHaloRef.current.setAttribute('opacity', flareOpacity.toFixed(3));
      }
      if (impactRingRef.current) {
        const ringT = progressBetween(elapsed, 4.26, 5.08);
        const ringOpacity = ringT <= 0 || ringT >= 1 ? 0 : Math.pow(1 - ringT, 1.45) * 0.58;
        const ringRadius = lerp(26, 178, easeOutPremium(ringT));
        impactRingRef.current.setAttribute('r', ringRadius.toFixed(1));
        impactRingRef.current.setAttribute('stroke-width', lerp(5, 1.2, ringT).toFixed(2));
        impactRingRef.current.setAttribute('opacity', ringOpacity.toFixed(3));
      }

      // Stage 4: Genuine AF monogram reveals smoothly before the rocket arrives
      if (afMonogramRef.current) {
        const afScale = lerp(0.91, 1, afReveal);
        const afBlur = lerp(6, 0, afReveal);
        const afOp = afReveal * (1 - completeReveal);
        afMonogramRef.current.style.opacity = afOp.toFixed(3);
        afMonogramRef.current.style.transform = `scale(${afScale.toFixed(4)})`;
        afMonogramRef.current.style.filter =
          afBlur > 0.05 ? `blur(${afBlur.toFixed(2)}px)` : 'none';
      }

      // Genuine official beveled arrow locks directly in place during the merge
      if (officialArrowRef.current) {
        const oaOp = svgToOfficial * (1 - completeReveal);
        officialArrowRef.current.style.opacity = oaOp.toFixed(3);
      }

      // Stage 5: Complete official AF logo (arrow-fin-logo.png) reveals with subtle premium glow & sheen
      if (completeLogoRef.current) {
        const settleT = progressBetween(elapsed, 4.38, 5.28);
        const settlePulse = settleT <= 0 || settleT >= 1 ? 0 : Math.sin(settleT * Math.PI) * 0.014;
        completeLogoRef.current.style.opacity = completeReveal.toFixed(3);
        completeLogoRef.current.style.transform = `scale(${(1 + settlePulse).toFixed(4)})`;
      }

      if (finalAuraRef.current) {
        const auraIn = easeInOutPremium(progressBetween(elapsed, 3.86, 4.88));
        const auraSettle = 1 - progressBetween(elapsed, 4.88, 5.55) * 0.52;
        finalAuraRef.current.style.opacity = (auraIn * auraSettle * 0.88).toFixed(3);
        finalAuraRef.current.style.transform = `scale(${lerp(0.84, 1.08, auraIn).toFixed(4)})`;
      }

      if (finalSheenRef.current) {
        const sheenT = easeInOutPremium(progressBetween(elapsed, 4.06, 5.06));
        const sheenOp = sheenT <= 0 || sheenT >= 1 ? 0 : Math.sin(sheenT * Math.PI) * 0.88;
        finalSheenRef.current.style.opacity = sheenOp.toFixed(3);
        finalSheenRef.current.style.transform = `translate3d(${lerp(-130, 130, sheenT).toFixed(1)}%, 0, 0) skewX(-22deg)`;
      }
    };

    if (prefersReduced) {
      applyFrame(5.6);
      return;
    }

    let rafId = 0;
    const startTime = performance.now();
    applyFrame(0);

    const tick = (now: number) => {
      const elapsed = (now - startTime) / 1000;
      applyFrame(elapsed);
      if (elapsed < 5.6) {
        rafId = window.requestAnimationFrame(tick);
      }
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      window.cancelAnimationFrame(rafId);
    };
  }, []);

  return (
    <motion.div
      className="af-intro-stage"
      style={
        fadingOut
          ? { position: 'absolute', inset: 0, zIndex: 4, pointerEvents: 'none' }
          : undefined
      }
      initial={{ opacity: 0, scale: 0.96, filter: 'blur(0px)' }}
      animate={
        fadingOut
          ? {
              opacity: 0,
              scale: 1.14,
              y: -10,
              filter: 'blur(14px)',
            }
          : {
              opacity: 1,
              scale: 1,
              y: 0,
              filter: 'blur(0px)',
            }
      }
      transition={
        fadingOut
          ? { duration: 0.68, ease: [0.32, 0, 0.16, 1] }
          : { duration: 0.35, ease: 'easeOut' }
      }
    >
      <div
        className="af-intro-canvas"
        role="img"
        aria-label="ARROW FIN logo animation"
      >
        {/* Subtle premium glow blooming behind the completed AF logo */}
        <div
          ref={finalAuraRef}
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: '-10% -8%',
            borderRadius: '999px',
            background:
              'radial-gradient(ellipse 62% 52% at 52% 46%, rgba(255, 201, 40, 0.36) 0%, rgba(164, 206, 255, 0.24) 45%, transparent 76%)',
            filter: 'blur(26px)',
            opacity: 0,
            pointerEvents: 'none',
          }}
        />

        {/* Stage 4: Actual existing AF monogram with open arrow channel */}
        <img
          ref={afMonogramRef}
          src={arrowFinAfOnly}
          alt=""
          aria-hidden="true"
          className="af-intro-layer"
          style={{ opacity: 0, transform: 'scale(0.96)' }}
        />

        {/* Stage 4 merge target: Actual existing beveled brand arrow aligned identically */}
        <img
          ref={officialArrowRef}
          src={arrowFinArrowOnly}
          alt=""
          aria-hidden="true"
          className="af-intro-layer af-intro-layer--arrow"
          style={{ opacity: 0 }}
        />

        {/* Stage 5: Complete official ARROW FIN logo reveal */}
        <img
          ref={completeLogoRef}
          src={arrowFinLogo}
          alt=""
          aria-hidden="true"
          className="af-intro-layer"
          style={{ opacity: 0 }}
        />

        {/* Subtle finishing light sweep masked cleanly to the AF logo shape only */}
        <div
          aria-hidden="true"
          style={{
            position: 'absolute',
            inset: 0,
            overflow: 'hidden',
            pointerEvents: 'none',
            mixBlendMode: 'screen',
            WebkitMaskImage: `url(${arrowFinLogo})`,
            WebkitMaskSize: 'contain',
            WebkitMaskRepeat: 'no-repeat',
            WebkitMaskPosition: 'center',
            maskImage: `url(${arrowFinLogo})`,
            maskSize: 'contain',
            maskRepeat: 'no-repeat',
            maskPosition: 'center',
          }}
        >
          <div
            ref={finalSheenRef}
            style={{
              position: 'absolute',
              top: '-10%',
              bottom: '-10%',
              left: '26%',
              width: '28%',
              background:
                'linear-gradient(90deg, rgba(253,181,1,0) 0%, rgba(255,209,76,0.58) 38%, rgba(255,248,214,0.88) 50%, rgba(255,209,76,0.52) 64%, rgba(253,181,1,0) 100%)',
              opacity: 0,
              transform: 'translate3d(-115%, 0, 0) skewX(-22deg)',
            }}
          />
        </div>

        {/* Stages 1, 2, 3 & 4: Tick draws -> Morphs to Arrow -> Travels forward with directional blur -> Enters AF */}
        <svg
          ref={svgArrowLayerRef}
          viewBox="0 0 1536 1024"
          fill="none"
          className="af-intro-layer af-intro-layer--arrow"
          style={{ overflow: 'visible' }}
          aria-hidden="true"
        >
          <defs>
            <linearGradient id="afGoldStroke" x1="232" y1="690" x2="1022" y2="314" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FDB501" />
              <stop offset="100%" stopColor="#FFC928" />
            </linearGradient>

            <linearGradient
              ref={trailGradRef}
              id="afTravelRibbon"
              x1="0"
              y1="800"
              x2="232"
              y2="690"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="#FDB501" stopOpacity="0" />
              <stop offset="55%" stopColor="#FFC928" stopOpacity="0.48" />
              <stop offset="100%" stopColor="#FFF5D6" stopOpacity="0.95" />
            </linearGradient>

            <radialGradient id="afTipSpark">
              <stop offset="0%" stopColor="#FFFDF2" stopOpacity="0.98" />
              <stop offset="36%" stopColor="#FFD24C" stopOpacity="0.65" />
              <stop offset="100%" stopColor="#FDB501" stopOpacity="0" />
            </radialGradient>

            <linearGradient id="afRocketPlume" x1="232" y1="690" x2="40" y2="732" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFF8DC" stopOpacity="0.95" />
              <stop offset="32%" stopColor="#FFD24C" stopOpacity="0.68" />
              <stop offset="72%" stopColor="#FDB501" stopOpacity="0.24" />
              <stop offset="100%" stopColor="#FDB501" stopOpacity="0" />
            </linearGradient>

            <linearGradient id="afNoseHighlight" x1="896" y1="418" x2="1022" y2="314" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#FFC928" stopOpacity="0.15" />
              <stop offset="60%" stopColor="#FFF3C4" stopOpacity="0.72" />
              <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0.95" />
            </linearGradient>

            <filter id="afArrowGlow" x="-30%" y="-30%" width="160%" height="160%">
              <feGaussianBlur stdDeviation="22" />
            </filter>

            <filter id="afRibbonGlow" x="-40%" y="-40%" width="180%" height="180%">
              <feGaussianBlur stdDeviation="14" />
            </filter>

            <filter id="afTravelBlur" x="-20%" y="-20%" width="140%" height="140%">
              <feGaussianBlur ref={motionBlurRef} stdDeviation="0 0" />
            </filter>
          </defs>

          {/* Continuous glowing ribbon trail + fine filament + subtle sparks following the rocket */}
          <path
            ref={trailRibbonGlowRef}
            d=""
            fill="none"
            stroke="url(#afTravelRibbon)"
            strokeWidth="36"
            strokeLinecap="round"
            filter="url(#afRibbonGlow)"
            opacity="0"
          />
          <path
            ref={trailRibbonRef}
            d=""
            fill="none"
            stroke="url(#afTravelRibbon)"
            strokeWidth="12"
            strokeLinecap="round"
            opacity="0"
          />
          <path
            ref={trailFilamentRef}
            d=""
            fill="none"
            stroke="url(#afTravelRibbon)"
            strokeWidth="3.5"
            strokeLinecap="round"
            opacity="0"
          />
          <g aria-hidden="true">
            {SPARK_SPECS.map((spec, idx) => (
              <circle
                key={idx}
                ref={(el) => {
                  sparkRefs.current[idx] = el;
                }}
                cx="0"
                cy="0"
                r={spec.size}
                fill={spec.color}
                opacity="0"
              />
            ))}
          </g>

          <g
            ref={arrowGroupRef}
            transform="translate(-395 224) translate(620 520) scale(0.76) translate(-620 -520)"
          >
            {/* Soft ambient gold glow behind transforming / travelling arrow */}
            <g ref={glowGroupRef} filter="url(#afArrowGlow)" opacity="0">
              <path
                ref={glowLeftRef}
                d="M 278 564 C 330 612 384 660 438 708"
                pathLength="1"
                stroke="url(#afGoldStroke)"
                strokeWidth="56"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1"
                strokeDashoffset="1"
                opacity="0"
              />
              <path
                ref={glowRightRef}
                d="M 438 708 C 528 628 618 548 708 468"
                pathLength="1"
                stroke="url(#afGoldStroke)"
                strokeWidth="56"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1"
                strokeDashoffset="1"
                opacity="0"
              />
              <path
                ref={glowHeadRef}
                d="M 708 468 L 708 468 L 708 468"
                stroke="url(#afGoldStroke)"
                strokeWidth="52"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0"
              />
            </g>

            {/* Tapered motion trails fanning smoothly behind the Tick -> Arrow morph */}
            <g ref={trail3GroupRef} opacity="0">
              <path
                ref={trail3LeftRef}
                d="M 278 564 C 330 612 384 660 438 708"
                stroke="url(#afGoldStroke)"
                strokeWidth="30"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                ref={trail3RightRef}
                d="M 438 708 C 528 628 618 548 708 468"
                stroke="url(#afGoldStroke)"
                strokeWidth="30"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            <g ref={trail2GroupRef} opacity="0">
              <path
                ref={trail2LeftRef}
                d="M 278 564 C 330 612 384 660 438 708"
                stroke="url(#afGoldStroke)"
                strokeWidth="38"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                ref={trail2RightRef}
                d="M 438 708 C 528 628 618 548 708 468"
                stroke="url(#afGoldStroke)"
                strokeWidth="38"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            <g ref={trail1GroupRef} opacity="0">
              <path
                ref={trail1LeftRef}
                d="M 278 564 C 330 612 384 660 438 708"
                stroke="url(#afGoldStroke)"
                strokeWidth="45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                ref={trail1RightRef}
                d="M 438 708 C 528 628 618 548 708 468"
                stroke="url(#afGoldStroke)"
                strokeWidth="45"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Subtle trailing speed-streak ghost during Stage 3 forward travel */}
            <g ref={travelStreakRef} transform="translate(-32 21)" filter="url(#afTravelBlur)" opacity="0">
              <path
                d="M 232 690 C 358 662 492 624 620 573"
                stroke="url(#afGoldStroke)"
                strokeWidth="40"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              <path
                d="M 620 573 C 742 524 858 450 968 358"
                stroke="url(#afGoldStroke)"
                strokeWidth="40"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </g>

            {/* Subtle corporate ignition flame plume trailing behind the rocket tail */}
            <g ref={rocketPlumeRef} opacity="0" filter="url(#afRibbonGlow)">
              <path
                ref={plumeOuterRef}
                d="M 236 710 L 120 715 L 228 670 Z"
                fill="url(#afRocketPlume)"
              />
              <path
                ref={plumeCoreRef}
                d="M 234 700 L 160 706 L 230 680 Z"
                fill="#FFFDF2"
                opacity="0.88"
              />
            </g>

            {/* Primary Tick -> Arrow vector with subtle directional travel blur */}
            <g filter="url(#afTravelBlur)">
              <path
                ref={leftPathRef}
                d="M 278 564 C 330 612 384 660 438 708"
                pathLength="1"
                stroke="url(#afGoldStroke)"
                strokeWidth="50"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1"
                strokeDashoffset="1"
                opacity="0"
              />
              <path
                ref={rightPathRef}
                d="M 438 708 C 528 628 618 548 708 468"
                pathLength="1"
                stroke="url(#afGoldStroke)"
                strokeWidth="50"
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeDasharray="1"
                strokeDashoffset="1"
                opacity="0"
              />
              <path
                ref={headPathRef}
                d="M 708 468 L 708 468 L 708 468"
                stroke="url(#afGoldStroke)"
                strokeWidth="46"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0"
              />

              {/* Sleek futuristic rocket-arrow details: minimal swept tail fins + sculpted nose highlight */}
              <g ref={rocketDetailRef} opacity="0">
                <path
                  d="M 332 666 L 224 646 L 264 684 Z"
                  fill="url(#afGoldStroke)"
                />
                <path
                  d="M 342 678 L 244 736 L 270 692 Z"
                  fill="url(#afGoldStroke)"
                />
                <path
                  d="M 852 356 L 1022 314 L 950 470 L 899 417 Z"
                  fill="url(#afGoldStroke)"
                />
                <path
                  d="M 896 418 L 1016 319"
                  stroke="url(#afNoseHighlight)"
                  strokeWidth="8"
                  strokeLinecap="round"
                />
              </g>
            </g>

            {/* Apex integration halo flare & subtle expanding impact ring when arrow locks into AF */}
            <circle
              ref={impactRingRef}
              cx="1022"
              cy="314"
              r="26"
              fill="none"
              stroke="url(#afGoldStroke)"
              strokeWidth="4"
              opacity="0"
            />
            <circle
              ref={tipHaloRef}
              cx="1022"
              cy="314"
              r="24"
              fill="url(#afTipSpark)"
              opacity="0"
            />

            {/* Luminous leading tip accent guiding draw -> morph -> travel */}
            <circle
              ref={tipSparkRef}
              cx="278"
              cy="564"
              r="38"
              fill="url(#afTipSpark)"
              opacity="0"
            />
          </g>
        </svg>
      </div>
    </motion.div>
  );
}
