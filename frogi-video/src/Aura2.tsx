// Aura edit v2 — built on the reference phonk edit's exact cut grid (measured from the reference video),
// using CapCut-style techniques: smooth slow-mo (90 fps interpolated source), reverse, velocity ramps,
// face-centred punch-ins, push-ins, shake, white flash cuts, half-screen flashes, B&W build before the drop.
// No text, no outlines.
import React from 'react';
import { AbsoluteFill, Audio, Easing, Freeze, OffthreadVideo, continueRender, delayRender, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import FACES from './aura-faces.json';

export const AURA2_FPS = 60;
export const AURA2_SECONDS = 17.2;
const DROP = 6.5;
const OUTRO = 14.9;

type Fx = 'shake' | 'ramp' | 'bw' | 'punch' | 'freezeEnd' | 'rgb' | 'echo' | 'zoomblur' | 'clone' | 'split3' | 'vivid' | 'vhs' | 'stutterZoom';
// at: output time; src: source second (s90.mp4) or reversed file; face: key into aura-faces.json
type Shot = { at: number; src: number; rate: number; face: string; rev?: string; fx?: Fx[]; zoom?: number; steps?: [number, number][] };

const SHOTS: Shot[] = [
  // ── before the drop: calm, moody, slow ──
  // flash-forward: half-beat glimpses of the best moments, in full colour
  { at: 0.0, src: 3.3, rate: 1.0, face: '3.5', fx: ['vivid', 'rgb', 'shake', 'punch'], zoom: 1.25 },
  { at: 0.26, src: 8.4, rate: 1.0, face: '8.6', fx: ['vivid', 'rgb', 'punch'], zoom: 1.2 },
  { at: 0.53, src: 9.45, rate: 1.0, face: '9.6', fx: ['vivid', 'shake', 'punch'], zoom: 1.35 },
  { at: 0.79, src: 21.5, rate: 1.0, face: '21.7', fx: ['vivid', 'rgb', 'punch'], zoom: 1.2 },
  { at: 1.05, src: 36.6, rate: 1.0, face: '36.8', fx: ['vivid', 'shake', 'punch'], zoom: 1.3 },
  // rewind back to the start
  { at: 1.32, src: 0, rate: 4.0, face: '1.6', rev: 'r0', fx: ['vhs'], zoom: 1.12 },
  // calm close-up, then she steps back
  { at: 1.88, src: 0.3, rate: 1.0, face: '0.3', zoom: 1.12 },
  { at: 2.95, src: 1.55, rate: 1.0, face: '1.6', fx: ['zoomblur'], zoom: 1.18 },
  // stutter zooms on the beat while the footage keeps flowing
  { at: 4.09, src: 13.6, rate: 0.95, face: '13.8', fx: ['stutterZoom'], steps: [[0, 1.15], [0.6, 1.5], [1.13, 1.95]] },
  { at: 5.78, src: 22.9, rate: 0.8, face: '23.1', zoom: 1.55, fx: ['bw'] },
  // ── drop ──
  { at: DROP, src: 2.25, rate: 0.5, face: '2.5', fx: ['shake', 'punch', 'ramp', 'rgb', 'echo'] },
  { at: 7.2, src: 3.3, rate: 0.4, face: '3.5', fx: ['punch', 'zoomblur', 'rgb'], zoom: 1.2 },
  { at: 7.9, src: 8.35, rate: 0.4, face: '8.6', fx: ['punch', 'shake', 'clone', 'echo'] },
  { at: 8.6, src: 0, rate: 0.6, face: '9.6', rev: 'r9.35', fx: ['punch', 'zoomblur'], zoom: 1.3 },
  { at: 9.27, src: 11.2, rate: 0.45, face: '11.4', fx: ['punch'], zoom: 1.4 },
  { at: 10.0, src: 0, rate: 0.55, face: '21.7', rev: 'r21.45', fx: ['punch', 'shake', 'rgb', 'echo'] },
  { at: 10.73, src: 27.1, rate: 0.4, face: '27.3', fx: ['punch', 'zoomblur'], zoom: 1.15 },
  { at: 11.4, src: 30.5, rate: 1.0, face: '30.7', fx: ['split3'] },
  { at: 11.8, src: 0, rate: 0.9, face: '32.5', rev: 'r32.25', fx: ['punch'], zoom: 1.25 },
  { at: 12.17, src: 35.55, rate: 0.45, face: '35.8', fx: ['ramp', 'shake', 'echo'] },
  { at: 12.9, src: 22.9, rate: 0.45, face: '23.1', fx: ['punch', 'rgb'], zoom: 1.6 }, // callback to the pre-drop close-up, now in colour
  { at: 13.6, src: 36.6, rate: 0.4, face: '36.8', fx: ['punch', 'shake', 'clone'] },
  { at: 14.3, src: 0, rate: 0.6, face: '40', rev: 'r40.0', fx: ['punch', 'zoomblur', 'echo'], zoom: 1.2 },
  // ── outro: last move in slow motion, then hold ──
  { at: OUTRO, src: 43.35, rate: 1.0, face: '43.6', fx: ['punch', 'shake', 'rgb'], zoom: 1.15 },
  { at: 15.63, src: 37.6, rate: 1.0, face: '36.8', fx: ['punch', 'zoomblur', 'echo'], zoom: 1.2 },
];
const FULL_FLASH = [6.43, 7.13, 7.87, 12.83, 13.57, 16.0];
const TITLE = 16.0; // the main beat ends here; the gold title takes the song's tail
const HALF_FLASH: [number, 'L' | 'R'][] = [[11.4, 'R'], [12.13, 'L']];

const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

const ShotView: React.FC<{ s: Shot; dur: number }> = ({ s, dur: durReal }) => {
  const fReal = useCurrentFrame();
  const { fps } = useVideoConfig();
  // effects below are designed in 30 fps frames; convert so they look the same at any fps
  const f = (fReal * 30) / fps;
  const dur = (durReal * 30) / fps;
  const fx = s.fx ?? [];
  const [fxp, fyp] = (FACES as Record<string, number[]>)[s.face] ?? [0.5, 0.45];
  const before = s.at < DROP && !fx.includes('vivid');

  // velocity ramp: 1.8× into the move, then slow motion; otherwise steady slow motion
  let video: React.ReactNode;
  const file = s.rev ? `aura/rev/${s.rev}.mp4` : 'aura/s90.mp4';
  const v = (rate: number, from: number) => (
    <OffthreadVideo src={staticFile(file)} trimBefore={Math.round(from * fps)} playbackRate={rate} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
  );
  if (fx.includes('ramp')) {
    const split = Math.round(durReal * 0.3);
    video = fReal < split ? v(1.8, s.src) : <Sequence from={split} layout="none">{v(s.rate, s.src + (split / fps) * 1.8)}</Sequence>;
  } else if (fx.includes('freezeEnd')) {
    const hold = Math.round(1.3 * fps);
    video = fReal < hold ? v(s.rate, s.src) : <Freeze frame={hold}>{v(s.rate, s.src)}</Freeze>;
  } else {
    video = v(s.rate, s.src);
  }

  // camera: base zoom on the face + slow push-in + punch at the cut
  let base = s.zoom ?? 1.12;
  if (s.steps) {
    const tl = f / 30; // seconds into the shot
    let cur = s.steps[0][1], prev = cur, at = 0;
    for (const [o, z] of s.steps) if (tl >= o) { prev = cur; cur = z; at = o; }
    const snap = interpolate(tl - at, [0, 0.08], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    base = prev + (cur - prev) * snap;
  }
  const push = interpolate(f, [0, dur], [1, before ? 1.06 : 1.1]);
  const punch = fx.includes('punch') ? interpolate(f, [0, 6], [1.18, 1], { ...clamp, easing: Easing.out(Easing.cubic) }) : 1;
  const scale = base * push * punch;
  let sx = 0, sy = 0, rot = 0;
  if (fx.includes('shake') && f < 9) {
    const k = 1 - f / 9;
    sx = (random(`x${s.at}${f}`) - 0.5) * 60 * k; sy = (random(`y${s.at}${f}`) - 0.5) * 60 * k; rot = (random(`r${s.at}${f}`) - 0.5) * 3 * k;
  }
  // grade: moody & muted before; B&W ramp into the drop; rich and contrasty after
  const bw = fx.includes('bw') ? interpolate(f, [dur * 0.35, dur], [0.35, 1], clamp) : before ? 0.35 : 0;
  const filter = before
    ? `grayscale(${bw}) contrast(1.12) brightness(.85) saturate(.85)`
    : 'contrast(1.22) saturate(1.18) brightness(.98)';
  let blur = fx.includes('ramp') ? interpolate(f, [0, dur * 0.3, dur * 0.38], [0, 5, 0], clamp) : 0;
  // zoom-blur transition in: rush in from a big blurred zoom
  const zb = fx.includes('zoomblur') ? interpolate(f, [0, 5], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) }) : 0;
  blur += zb * 14;
  const zScale = 1 + zb * 0.45;
  const rgb = fx.includes('rgb') ? interpolate(f, [0, 7], [26, 0], clamp) : 0;
  if (fx.includes('vhs')) { sx += (random(`vh${Math.floor(f)}`) - 0.5) * 30; blur += 2; }
  const tf = `translate(${sx}px, ${sy}px) rotate(${rot}deg) scale(${scale * zScale})`;
  const camera = (child: React.ReactNode, extra?: React.CSSProperties) => (
    <AbsoluteFill style={{ transformOrigin: `${fxp * 100}% ${fyp * 100}%`, transform: tf, filter: `${filter} blur(${blur}px)`, ...extra }}>{child}</AbsoluteFill>
  );
  // echo trail: two earlier copies of the same moment, ghosted behind
  const echo = fx.includes('echo') && !s.rev
    ? [0.12, 0.24].map((lag, k) => (
        <React.Fragment key={k}>{camera(
          <OffthreadVideo src={staticFile(file)} trimBefore={Math.max(0, Math.round((s.src - lag) * fps))} playbackRate={s.rate} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />,
          { opacity: 0.32 - k * 0.12, mixBlendMode: 'screen' },
        )}</React.Fragment>
      ))
    : null;
  // clone: faded cutouts of her either side, on the beat
  const cloneA = fx.includes('clone') ? interpolate(f, [0, 3, dur - 4, dur], [0, 0.55, 0.45, 0], clamp) : 0;
  const clone = cloneA > 0
    ? [-1, 1].map((side) => (
        <AbsoluteFill key={side} style={{ opacity: cloneA, transform: `translateX(${side * (230 + f * 4)}px) scale(${scale * 0.92})`, transformOrigin: `${fxp * 100}% ${fyp * 100}%`, filter: 'brightness(1.3) saturate(.4) hue-rotate(200deg) blur(1px)', mixBlendMode: 'screen' }}>
          <OffthreadVideo src={staticFile('aura/person.webm')} transparent trimBefore={Math.round(s.src * fps)} playbackRate={s.rate} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
      ))
    : null;
  if (fx.includes('split3')) {
    // three full-body copies of her side by side that slide together and merge into one
    const p = interpolate(f, [1, dur - 2], [0, 1], { ...clamp, easing: Easing.in(Easing.cubic) });
    const merged = f >= dur - 2;
    const cut = (lag: number, x: number, k: number) => (
      <AbsoluteFill key={k} style={{ transform: `translateX(${x}px) scale(${0.72 + 0.28 * p})`, transformOrigin: '50% 60%', filter: `${filter} drop-shadow(0 0 24px rgba(0,0,0,.6))`, opacity: k === 1 ? 1 : 1 - p * 0.6 }}>
        <OffthreadVideo src={staticFile('aura/person.webm')} transparent trimBefore={Math.round((s.src + lag) * fps)} playbackRate={s.rate} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
      </AbsoluteFill>
    );
    const spread = 330 * (1 - p);
    return (
      <AbsoluteFill style={{ background: 'black', overflow: 'hidden' }}>
        {/* the room behind, dark and soft */}
        <AbsoluteFill style={{ filter: `${filter} blur(10px) brightness(.45)`, transform: 'scale(1.1)' }}>
          <OffthreadVideo src={staticFile('aura/s90.mp4')} trimBefore={Math.round(s.src * fps)} playbackRate={s.rate} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
        </AbsoluteFill>
        {cut(0.14, -spread, 0)}
        {cut(0.07, spread, 2)}
        {cut(0, 0, 1)}
        {merged && <AbsoluteFill style={{ background: 'white', opacity: 0.6 }} />}
      </AbsoluteFill>
    );
  }

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: 'black' }}>
      {echo}
      {rgb > 0.5 ? (
        <>
          {camera(video, { filter: `${filter} blur(${blur}px) url(#a2-r)`, transform: `${tf} translateX(${rgb}px)`, mixBlendMode: 'screen' })}
          {camera(video, { filter: `${filter} blur(${blur}px) url(#a2-g)`, mixBlendMode: 'screen' })}
          {camera(video, { filter: `${filter} blur(${blur}px) url(#a2-b)`, transform: `${tf} translateX(${-rgb}px)`, mixBlendMode: 'screen' })}
        </>
      ) : camera(video)}
      {clone}
      {fx.includes('vhs') && (
        <AbsoluteFill style={{ background: 'repeating-linear-gradient(0deg, rgba(0,0,0,.28) 0 3px, transparent 3px 7px)', mixBlendMode: 'multiply' }}>
          <div style={{ position: 'absolute', left: 0, right: 0, top: `${(f * 37) % 100}%`, height: 60, background: 'rgba(255,255,255,.18)', filter: 'blur(6px)' }} />
        </AbsoluteFill>
      )}
      {/* bloom: soft glow on the highlights */}
      {!before && camera(video, { filter: `${filter} blur(28px) brightness(1.2)`, opacity: 0.2, mixBlendMode: 'screen' })}
      {/* teal-shadow / warm-highlight look after the drop */}
      {!before && <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,70,90,.22), rgba(0,0,0,0) 50%, rgba(255,140,40,.12))', mixBlendMode: 'overlay' }} />}
    </AbsoluteFill>
  );
};

const CUTS = [1.88, 2.95, 5.78, 6.5, 7.2, 7.9, 8.6, 9.27, 10.0, 10.73, 11.43, 11.8, 12.17, 12.9, 13.6, 14.3];
const LightLeak: React.FC<{ t: number }> = ({ t }) => {
  let c = -99; let k = 0;
  CUTS.forEach((x, i) => { if (x <= t) { c = x; k = i; } });
  const p = (t - c) / 0.45;
  if (p < 0 || p > 1) return null;
  const a = Math.sin(p * Math.PI) * (t < DROP ? 0.35 : 0.6);
  const fromLeft = k % 2 === 0;
  const x = fromLeft ? -20 + p * 70 : 120 - p * 70;
  const col = k % 3 === 0 ? '255,120,40' : k % 3 === 1 ? '255,60,140' : '255,190,90';
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen', opacity: a, background: `radial-gradient(ellipse 55% 75% at ${x}% ${30 + (k % 4) * 12}%, rgba(${col},.95), rgba(${col},.25) 40%, transparent 70%)` }} />
  );
};

const Burst: React.FC<{ t: number }> = ({ t }) => {
  const s = FULL_FLASH.filter((x) => x <= t).pop();
  if (s === undefined) return null;
  const k = t - s;
  if (k > 0.7) return null;
  return (
    <AbsoluteFill style={{ mixBlendMode: 'screen' }}>
      {Array.from({ length: 40 }).map((_, i) => {
        const ang = random(`ba${s}${i}`) * Math.PI * 2;
        const sp = 500 + random(`bs${s}${i}`) * 1400;
        const x = 540 + Math.cos(ang) * sp * k, y = 820 + Math.sin(ang) * sp * k;
        const sz = 3 + random(`bz${s}${i}`) * 6;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: sz, height: sz, borderRadius: sz, background: '#fff', boxShadow: '0 0 14px 4px rgba(255,220,160,.9)', opacity: 1 - k / 0.7 }} />;
      })}
    </AbsoluteFill>
  );
};

const Grain: React.FC<{ f: number }> = ({ f }) => (
  <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity: 0.08, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
    <filter id="a2grain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 10} /></filter>
    <rect width="100%" height="100%" filter="url(#a2grain)" />
  </svg>
);

const useAnton = () => {
  const [h] = React.useState(() => delayRender('anton'));
  React.useEffect(() => {
    new FontFace('AuraGold', `url(${staticFile('fonts/Anton.woff2')})`).load()
      .then((f) => document.fonts.add(f)).catch(() => undefined).finally(() => continueRender(h));
  }, [h]);
};

// Bold gold "AURA" that slams in on the last hit: shake, light sweep across the metal, rising gold sparks.
const GoldTitle: React.FC<{ t: number }> = ({ t }) => {
  const slam = interpolate(t, [0, 0.18], [1.9, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const settle = 1 + t * 0.03;
  const shake = t < 0.3 ? (1 - t / 0.3) * 22 : 0;
  const sx = (random(`tx${Math.round(t * 30)}`) - 0.5) * shake, sy = (random(`ty${Math.round(t * 30)}`) - 0.5) * shake;
  const sweep = interpolate(t, [0.25, 0.95], [-40, 140], clamp);
  const glow = 0.6 + 0.4 * Math.sin(t * 6);
  const letters = 'AURA'.split('');
  const gold = 'linear-gradient(180deg, #fff6d0 0%, #f7d774 26%, #d39a2c 50%, #7a4c0e 68%, #f4cf68 100%)';
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse 70% 45% at 50% 50%, #2a1b05 0%, #050402 70%)' }}>
      {Array.from({ length: 70 }).map((_, i) => {
        const x = random(`ex${i}`) * 1080;
        const y = 1950 - ((random(`ey${i}`) * 1900 + t * (180 + random(`es${i}`) * 420)) % 2000);
        const z = 2 + random(`ez${i}`) * 5;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: z, height: z * 2.2, borderRadius: z, background: '#ffd27a', boxShadow: '0 0 12px 3px rgba(255,180,60,.75)', opacity: 0.35 + 0.65 * random(`eo${i}`) }} />;
      })}
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', transform: `translate(${sx}px, ${sy}px) scale(${slam * settle})` }}>
        <div style={{ position: 'relative', display: 'flex', gap: 10, fontFamily: 'AuraGold', fontSize: 330, letterSpacing: 8,
          filter: `drop-shadow(0 0 ${30 * glow}px rgba(255,190,60,.7)) drop-shadow(0 8px 3px rgba(0,0,0,.85))` }}>
          {letters.map((ch, i) => {
            const d = i * 0.05;
            const a = interpolate(t, [d, d + 0.12], [0, 1], clamp);
            return <span key={i} style={{ display: 'inline-block', opacity: a, transform: `translateY(${(1 - a) * 60}px)`, background: gold, WebkitBackgroundClip: 'text', color: 'transparent' }}>{ch}</span>;
          })}
          <div style={{ position: 'absolute', inset: 0, display: 'flex', gap: 10, letterSpacing: 8, background: `linear-gradient(105deg, transparent ${sweep - 10}%, rgba(255,255,255,.9) ${sweep}%, transparent ${sweep + 10}%)`, WebkitBackgroundClip: 'text', color: 'transparent', mixBlendMode: 'screen' }}>AURA</div>
        </div>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

const Sparks: React.FC<{ t: number }> = ({ t }) => {
  const k = t - OUTRO;
  if (k < 0) return null;
  const a = interpolate(k, [0, 0.4], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ opacity: a, mixBlendMode: 'screen' }}>
      {Array.from({ length: 60 }).map((_, i) => {
        const x = random(`gx${i}`) * 1080;
        const y = 1950 - ((random(`gy${i}`) * 1900 + k * (150 + random(`gs${i}`) * 350)) % 2000);
        const s = 2 + random(`gz${i}`) * 5;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: s * 2, borderRadius: s, background: '#ffd27a', boxShadow: '0 0 12px 3px rgba(255,180,60,.7)', opacity: 0.4 + 0.6 * random(`go${i}`) }} />;
      })}
    </AbsoluteFill>
  );
};

export const AuraEdit2: React.FC = () => {
  useAnton();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const fr = (x: number) => Math.round(x * fps);
  const total = fr(AURA2_SECONDS);
  const full = Math.max(0, ...FULL_FLASH.map((s) => (t >= s && t < s + 0.1 ? 1 - (t - s) / 0.13 : 0)));
  const half = HALF_FLASH.find(([s]) => t >= s && t < s + 0.1);
  const fadeOut = interpolate(f, [total - 8, total], [0, 1], clamp);
  return (
    <AbsoluteFill style={{ background: 'black' }}>
      {SHOTS.map((s, i) => {
        const from = fr(s.at);
        const to = i < SHOTS.length - 1 ? fr(SHOTS[i + 1].at) : total;
        return (
          <Sequence key={i} from={from} durationInFrames={to - from}>
            <ShotView s={s} dur={to - from} />
          </Sequence>
        );
      })}
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <filter id="a2-r"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id="a2-g"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id="a2-b"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
      </svg>
      <LightLeak t={t} />
      <Burst t={t} />
      {t >= TITLE && <GoldTitle t={t - TITLE} />}
      <Grain f={f} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)' }} />
      {full > 0 && <AbsoluteFill style={{ background: 'white', opacity: full }} />}
      {half && <div style={{ position: 'absolute', top: 0, bottom: 0, width: 540, left: half[1] === 'L' ? 0 : 540, background: 'white' }} />}
      <AbsoluteFill style={{ background: 'black', opacity: fadeOut }} />
      <Audio src={staticFile('aura/phonk.wav')} />
    </AbsoluteFill>
  );
};
