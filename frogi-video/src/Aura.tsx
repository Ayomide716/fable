// "Aura farm" edit competition entry. One continuous take, so her original audio and moves stay in sync;
// every effect is timed to the song's beats (129 BPM) and her movement peaks.
// Layers: background (src.mp4, graded) → text behind her → her cutout (person.webm, alpha) → glow outline (outline.mp4).
import React from 'react';
import { AbsoluteFill, Audio, Easing, Freeze, OffthreadVideo, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { F, useKitFonts } from './kit';

export const AURA_FPS = 30;
export const AURA_SECONDS = 45.9;

const BEATS = [0.12, 0.56, 1.02, 1.51, 1.97, 2.46, 2.93, 3.41, 3.88, 4.37, 4.83, 5.32, 5.8, 6.27, 6.73, 7.22, 7.69, 8.17, 8.66, 9.13, 9.61, 10.08, 10.57, 11.03, 11.52, 11.98, 12.47, 12.96, 13.42, 13.91, 14.4, 14.86, 15.35, 15.81, 16.28, 16.76, 17.23, 17.72, 18.2, 18.67, 19.18, 19.62, 20.09, 20.55, 21.04, 21.52, 21.99, 22.48, 22.94, 23.43, 23.89, 24.38, 24.85, 25.33, 25.8, 26.28, 26.77, 27.24, 27.7, 28.19, 28.68, 29.14, 29.61, 30.07, 30.56, 31.02, 31.51, 31.97, 32.46, 32.95, 33.44, 33.9, 34.37, 34.85, 35.32, 35.81, 36.27, 36.76, 37.24, 37.71, 38.17, 38.66, 39.13, 39.61, 40.08, 40.57, 41.05, 41.52, 41.98, 42.47, 42.93, 43.42, 43.89, 44.37, 44.86, 45.33];
// her strongest moves (motion peaks) — the hits we punch on
const HITS = [2.5, 3.5, 4.5, 5.43, 6.53, 7.27, 8.53, 9.53, 11.37, 12.57, 21.63, 22.63, 23.7, 24.63, 27.3, 30.7, 32.47, 33.7, 35.7, 36.73, 37.73, 39.93, 41.77, 43.57];
const INTRO_END = 2.3;     // close-up → wide
const BREAK = [14.0, 21.0]; // quiet section: she goes slow and confident
// freeze-frames on her best poses (video holds, music keeps going, then cuts back in time)
const FREEZES: [number, number][] = [[27.3, 0.5], [35.7, 0.45], [39.93, 0.5]];
const END_FREEZE = 44.9;

const clamp = { extrapolateLeft: 'clamp' as const, extrapolateRight: 'clamp' as const };
const lastBefore = (arr: number[], t: number) => { let r = -99; for (const x of arr) { if (x <= t) r = x; else break; } return r; };
const inBreak = (t: number) => t >= BREAK[0] && t < BREAK[1];

// Every layer shows the same source frame: normally the current frame, frozen during a freeze window.
const useSrcFrame = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  if (t >= END_FREEZE) return Math.round(END_FREEZE * fps);
  for (const [s, d] of FREEZES) if (t >= s && t < s + d) return Math.round(s * fps);
  return null;
};

const Layer: React.FC<{ file: string; transparent?: boolean; style?: React.CSSProperties }> = ({ file, transparent, style }) => {
  const frozen = useSrcFrame();
  const v = <OffthreadVideo src={staticFile(`aura/${file}`)} muted transparent={transparent} style={{ width: '100%', height: '100%', objectFit: 'cover', ...style }} />;
  return frozen === null ? v : <Freeze frame={frozen}>{v}</Freeze>;
};

const BehindText: React.FC<{ t: number }> = ({ t }) => {
  // big "AURA" behind her during the breakdown, and her name-style tag later
  const a = interpolate(t, [BREAK[0], BREAK[0] + 0.6, BREAK[1] - 0.3, BREAK[1]], [0, 1, 1, 0], clamp);
  const spread = interpolate(t, [BREAK[0], BREAK[1]], [0.05, 0.2]);
  if (a <= 0) return null;
  return (
    <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center' }}>
      <div style={{ marginTop: -380, fontFamily: F.head, fontSize: 330, letterSpacing: `${spread}em`, color: 'rgba(255,255,255,.9)', opacity: a, textShadow: '0 0 60px rgba(167,139,250,.8)' }}>AURA</div>
    </AbsoluteFill>
  );
};

const Meter: React.FC<{ t: number }> = ({ t }) => {
  const hits = HITS.filter((h) => h <= t).length + FREEZES.filter(([s]) => s <= t).length * 3;
  const val = t >= END_FREEZE ? '∞' : (hits * 100 + Math.round(Math.max(0, t - INTRO_END) * 7)).toLocaleString('en-US');
  const last = Math.max(lastBefore(HITS, t), ...FREEZES.map(([s]) => (s <= t ? s : -99)));
  const pop = interpolate(t - last, [0, 0.25], [1.25, 1], clamp);
  const show = interpolate(t, [INTRO_END, INTRO_END + 0.4], [0, 1], clamp);
  return (
    <div style={{ position: 'absolute', top: 170, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: show }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 18, padding: '14px 34px', borderRadius: 999, background: 'rgba(10,8,20,.45)', border: '1px solid rgba(196,181,253,.35)', backdropFilter: 'blur(8px)' }}>
        <span style={{ fontFamily: F.mono, fontSize: 30, letterSpacing: 6, color: 'rgba(221,214,254,.85)' }}>AURA</span>
        <span style={{ fontFamily: F.head, fontSize: 56, color: 'white', display: 'inline-block', transform: `scale(${pop})`, textShadow: '0 0 24px rgba(167,139,250,.9)' }}>{val}</span>
      </div>
    </div>
  );
};

const PlusPop: React.FC<{ t: number }> = ({ t }) => {
  const fz = FREEZES.find(([s, d]) => t >= s && t < s + d + 0.2);
  if (!fz) return null;
  const k = t - fz[0];
  const a = interpolate(k, [0, 0.12, fz[1], fz[1] + 0.2], [0, 1, 1, 0], clamp);
  return (
    <div style={{ position: 'absolute', top: 1250, left: 0, right: 0, textAlign: 'center', fontFamily: F.head, fontSize: 120, color: 'white', opacity: a, transform: `scale(${0.8 + 0.2 * Math.min(1, k / 0.15)}) rotate(-4deg)`, textShadow: '0 0 40px rgba(167,139,250,1)' }}>
      +1000 aura
    </div>
  );
};

export const AuraEdit: React.FC = () => {
  useKitFonts();
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = f / fps;
  const intro = t < INTRO_END;
  const brk = inBreak(t);
  const end = t >= END_FREEZE;

  // beat pulse (every beat) and hit punch (her moves)
  const beatK = interpolate(t - lastBefore(BEATS, t), [0, 0.22], [1, 0], clamp);
  const hit = lastBefore(HITS, t);
  const hitK = brk || intro ? 0 : interpolate(t - hit, [0, 0.2], [1, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const isFrozen = FREEZES.some(([s, d]) => t >= s && t < s + d) || end;

  let scale = 1 + hitK * 0.09;
  if (intro) scale = interpolate(t, [0, INTRO_END], [1.0, 1.08]);
  if (brk) scale = interpolate(t, BREAK, [1.0, 1.14], { ...clamp, easing: Easing.inOut(Easing.quad) });
  if (isFrozen) scale *= 1.06;
  if (end) scale = 1.06 + (t - END_FREEZE) * 0.04;

  // shake on her biggest hits after the drop
  const shake = !brk && !intro && t > BREAK[1] && t - hit < 0.18 ? 1 - (t - hit) / 0.18 : 0;
  const sx = (random(`sx${f}`) - 0.5) * 30 * shake, sy = (random(`sy${f}`) - 0.5) * 30 * shake;

  // background grade: moody before, near-black in the breakdown, neon after the drop
  const bgFilter = intro
    ? 'grayscale(.9) contrast(1.15) brightness(.8)'
    : brk
      ? `grayscale(1) brightness(${interpolate(t, [BREAK[0], BREAK[0] + 0.8], [0.6, 0.18], clamp)})`
      : t < BREAK[0]
        ? 'saturate(.6) contrast(1.15) brightness(.62) hue-rotate(-10deg)'
        : 'saturate(1.5) contrast(1.2) brightness(.55) hue-rotate(15deg)';
  const tint = intro ? 'transparent' : brk ? 'rgba(20,10,40,.35)' : t < BREAK[0] ? 'rgba(70,40,160,.28)' : 'rgba(120,40,220,.32)';
  const personFilter = intro ? 'grayscale(.6) contrast(1.15)' : 'contrast(1.12) saturate(1.12) brightness(1.04)';
  const glowColor = brk ? '#ffffff' : t < BREAK[0] ? '#a78bfa' : '#c084fc';
  const glow = intro ? 0 : (brk ? 0.9 : 0.55 + 0.45 * beatK) * (isFrozen ? 1.4 : 1);

  // each flash is only on inside its own short window
  const fl = (start: number, peak: number, d: number) => (t >= start && t < start + d ? peak * (1 - (t - start) / d) : 0);
  const flash = Math.max(fl(INTRO_END, 0.9, 0.15), fl(BREAK[1], 1, 0.2), ...FREEZES.map(([st]) => fl(st, 0.8, 0.12)), fl(END_FREEZE, 0.9, 0.15));
  const bars = brk ? interpolate(t, [BREAK[0], BREAK[0] + 0.5, BREAK[1] - 0.2, BREAK[1]], [0, 160, 160, 0], clamp) : 0;
  const endA = interpolate(t, [END_FREEZE + 0.2, END_FREEZE + 0.6], [0, 1], clamp);

  return (
    <AbsoluteFill style={{ background: 'black' }}>
      <AbsoluteFill style={{ transform: `translate(${sx}px, ${sy}px) scale(${scale})` }}>
        <AbsoluteFill style={{ filter: bgFilter }}><Layer file="src.mp4" /></AbsoluteFill>
        <AbsoluteFill style={{ background: tint, mixBlendMode: 'color' }} />
        <BehindText t={t} />
        {/* glow outline, recoloured */}
        <AbsoluteFill style={{ opacity: glow, mixBlendMode: 'screen' }}>
          <AbsoluteFill style={{ isolation: 'isolate' }}>
            <Layer file="outline.mp4" />
            <AbsoluteFill style={{ background: glowColor, mixBlendMode: 'multiply' }} />
          </AbsoluteFill>
        </AbsoluteFill>
        <AbsoluteFill style={{ filter: personFilter }}><Layer file="person.webm" transparent /></AbsoluteFill>
      </AbsoluteFill>

      {/* cinematic bars in the breakdown */}
      <div style={{ position: 'absolute', left: 0, right: 0, top: 0, height: bars, background: 'black' }} />
      <div style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: bars, background: 'black' }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.6) 100%)' }} />

      {!intro && !end && <Meter t={t} />}
      <PlusPop t={t} />
      {intro && (
        <div style={{ position: 'absolute', bottom: 380, left: 0, right: 0, textAlign: 'center', fontFamily: F.mono, fontSize: 40, letterSpacing: 12, color: 'rgba(255,255,255,.85)', opacity: interpolate(t, [0.2, 0.6, 1.9, 2.3], [0, 1, 1, 0], clamp) }}>
          AURA CHECK
        </div>
      )}
      {end && (
        <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', opacity: endA }}>
          <div style={{ marginTop: 900, fontFamily: F.head, fontSize: 150, color: 'white', textShadow: '0 0 60px rgba(192,132,252,1)', letterSpacing: '-0.02em' }}>AURA: ∞</div>
        </AbsoluteFill>
      )}
      {flash > 0.01 && <AbsoluteFill style={{ background: 'white', opacity: flash }} />}
      <Audio src={staticFile('aura/song.wav')} />
    </AbsoluteFill>
  );
};
