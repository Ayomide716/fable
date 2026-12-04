// Aura edit v2 — built on the reference phonk edit's exact cut grid (measured from the reference video),
// using CapCut-style techniques: smooth slow-mo (90 fps interpolated source), reverse, velocity ramps,
// face-centred punch-ins, push-ins, shake, white flash cuts, half-screen flashes, B&W build before the drop.
// No text, no outlines.
import React from 'react';
import { AbsoluteFill, Audio, Easing, Freeze, OffthreadVideo, interpolate, random, Sequence, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import FACES from './aura-faces.json';

export const AURA2_FPS = 30;
export const AURA2_SECONDS = 17.2;
const DROP = 6.5;
const OUTRO = 14.9;

type Fx = 'shake' | 'ramp' | 'bw' | 'punch' | 'freezeEnd';
// at: output time; src: source second (s90.mp4) or reversed file; face: key into aura-faces.json
type Shot = { at: number; src: number; rate: number; face: string; rev?: string; fx?: Fx[]; zoom?: number };

const SHOTS: Shot[] = [
  // ── before the drop: calm, moody, slow ──
  { at: 0.0, src: 0.0, rate: 0.75, face: '0.3', zoom: 1.12 },
  { at: 1.5, src: 1.3, rate: 0.55, face: '1.6', zoom: 1.08 },
  { at: 2.17, src: 13.6, rate: 0.5, face: '13.8', zoom: 1.25 },
  { at: 2.8, src: 16.0, rate: 0.55, face: '16.3', zoom: 1.1 },
  { at: 4.2, src: 17.05, rate: 0.55, face: '17.3', zoom: 1.35 },
  { at: 4.93, src: 19.3, rate: 0.5, face: '19.5', zoom: 1.2 },
  { at: 5.67, src: 22.9, rate: 0.45, face: '23.1', zoom: 1.55, fx: ['bw'] },
  // ── drop ──
  { at: DROP, src: 2.25, rate: 0.5, face: '2.5', fx: ['shake', 'punch', 'ramp'] },
  { at: 7.2, src: 3.3, rate: 0.4, face: '3.5', fx: ['punch'], zoom: 1.2 },
  { at: 7.9, src: 8.35, rate: 0.4, face: '8.6', fx: ['punch', 'shake'] },
  { at: 8.6, src: 0, rate: 0.6, face: '9.6', rev: 'r9.35', fx: ['punch'], zoom: 1.3 },
  { at: 9.27, src: 11.2, rate: 0.45, face: '11.4', fx: ['punch'], zoom: 1.4 },
  { at: 10.0, src: 0, rate: 0.55, face: '21.7', rev: 'r21.45', fx: ['punch', 'shake'] },
  { at: 10.73, src: 27.1, rate: 0.4, face: '27.3', fx: ['punch'], zoom: 1.15 },
  { at: 11.43, src: 30.55, rate: 1.0, face: '30.7', fx: ['shake'] },
  { at: 11.8, src: 0, rate: 0.9, face: '32.5', rev: 'r32.25', fx: ['punch'], zoom: 1.25 },
  { at: 12.17, src: 35.55, rate: 0.45, face: '35.8', fx: ['ramp', 'shake'] },
  { at: 12.9, src: 22.9, rate: 0.45, face: '23.1', fx: ['punch'], zoom: 1.6 }, // callback to the pre-drop close-up, now in colour
  { at: 13.6, src: 36.6, rate: 0.4, face: '36.8', fx: ['punch', 'shake'] },
  { at: 14.3, src: 0, rate: 0.6, face: '40', rev: 'r40.0', fx: ['punch'], zoom: 1.2 },
  // ── outro: last move in slow motion, then hold ──
  { at: OUTRO, src: 43.35, rate: 0.35, face: '43.6', fx: ['freezeEnd', 'shake'], zoom: 1.1 },
];
const FULL_FLASH = [6.43, 7.13, 7.87, 12.83, 13.57];
const HALF_FLASH: [number, 'L' | 'R'][] = [[11.4, 'R'], [12.13, 'L']];

const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };

const ShotView: React.FC<{ s: Shot; dur: number }> = ({ s, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fx = s.fx ?? [];
  const [fxp, fyp] = (FACES as Record<string, number[]>)[s.face] ?? [0.5, 0.45];
  const before = s.at < DROP;

  // velocity ramp: 1.8× into the move, then slow motion; otherwise steady slow motion
  let video: React.ReactNode;
  const file = s.rev ? `aura/rev/${s.rev}.mp4` : 'aura/s90.mp4';
  const v = (rate: number, from: number) => (
    <OffthreadVideo src={staticFile(file)} trimBefore={Math.round(from * fps)} playbackRate={rate} muted style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
  );
  if (fx.includes('ramp')) {
    const split = Math.round(dur * 0.3);
    video = f < split ? v(1.8, s.src) : <Sequence from={split} layout="none">{v(s.rate, s.src + (split / fps) * 1.8)}</Sequence>;
  } else if (fx.includes('freezeEnd')) {
    const hold = Math.round(1.3 * fps);
    video = f < hold ? v(s.rate, s.src) : <Freeze frame={hold}>{v(s.rate, s.src)}</Freeze>;
  } else {
    video = v(s.rate, s.src);
  }

  // camera: base zoom on the face + slow push-in + punch at the cut
  const base = s.zoom ?? 1.12;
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
  const blur = fx.includes('ramp') ? interpolate(f, [0, dur * 0.3, dur * 0.38], [0, 5, 0], clamp) : 0;

  return (
    <AbsoluteFill style={{ overflow: 'hidden', background: 'black' }}>
      <AbsoluteFill style={{ transformOrigin: `${fxp * 100}% ${fyp * 100}%`, transform: `translate(${sx}px, ${sy}px) rotate(${rot}deg) scale(${scale})`, filter: `${filter} blur(${blur}px)` }}>
        {video}
      </AbsoluteFill>
      {/* teal-shadow / warm-highlight look after the drop */}
      {!before && <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,70,90,.22), rgba(0,0,0,0) 50%, rgba(255,140,40,.12))', mixBlendMode: 'overlay' }} />}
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
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const fr = (x: number) => Math.round(x * fps);
  const total = fr(AURA2_SECONDS);
  const full = Math.max(0, ...FULL_FLASH.map((s) => (t >= s && t < s + 0.1 ? 1 - (t - s) / 0.13 : 0)));
  const half = HALF_FLASH.find(([s]) => t >= s && t < s + 0.1);
  const fadeOut = interpolate(f, [total - 15, total], [0, 1], clamp);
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
      <Sparks t={t} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)' }} />
      {full > 0 && <AbsoluteFill style={{ background: 'white', opacity: full }} />}
      {half && <div style={{ position: 'absolute', top: 0, bottom: 0, width: 540, left: half[1] === 'L' ? 0 : 540, background: 'white' }} />}
      <AbsoluteFill style={{ background: 'black', opacity: fadeOut }} />
      <Audio src={staticFile('aura/phonk.wav')} />
    </AbsoluteFill>
  );
};
