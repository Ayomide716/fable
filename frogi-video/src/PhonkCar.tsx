// Phonk car edit ("before vs after the build"), cut to the reference track's beats.
// Footage: Mixkit free stock (public/phonk/raw, not in the repo). Reversed segments: public/phonk/rev.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, Easing, Freeze, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

export const PH_FPS = 30;
export const PH_SECONDS = 17.2;
const DROP = 6.88; // white flash + bass drop
const OUTRO = 14.9;

type Fx = 'punch' | 'shake' | 'flash' | 'rgb' | 'freeze' | 'ramp' | 'slow' | 'stutter' | 'blink';
type Shot = { at: number; file: string; src: number; focus: number; fx?: Fx[]; rate?: number; before?: boolean };

// One hero car: every shot is the same red sports car (Mixkit shoot 49–75). "rev/" files are reversed segments.
const FOCUS: Record<string, number> = { '49': 0.6, '50': 0.45, '63': 0.5, '64': 0.55, '65': 0.5, '66': 0.42, '74': 0.3, '75': 0.5 };
const S = (at: number, file: string, src: number, fx: Fx[] = [], rate?: number, before?: boolean): Shot => ({
  at, file, src, fx, rate, before, focus: FOCUS[file.replace(/\D/g, '')] ?? 0.5,
});
const B = true;
const SHOTS: Shot[] = [
  // BEFORE — dark, desaturated, slow; two beats per shot
  S(0.0, 'raw/66.mp4', 1.0, ['slow'], 0.6, B),
  S(1.32, 'raw/65.mp4', 1.0, ['slow'], 0.6, B),
  S(2.44, 'raw/74.mp4', 1.5, ['slow'], 0.6, B),
  S(3.48, 'raw/75.mp4', 2.0, ['slow'], 0.6, B),
  S(4.69, 'raw/64.mp4', 1.0, ['slow'], 0.7, B),
  S(5.78, 'raw/63.mp4', 1.0, ['slow'], 0.7, B),
  // build-up stutter
  S(6.45, 'raw/49.mp4', 5.4, ['stutter', 'rgb']),
  // AFTER — a cut on every hit, reverse on almost every other one
  S(6.88, 'raw/63.mp4', 2.0, ['flash', 'shake', 'punch', 'rgb']),
  S(7.41, 'rev/49.mp4', 0.0, ['punch']),
  S(7.59, 'raw/50.mp4', 4.0, ['shake', 'blink']),
  S(7.94, 'rev/64.mp4', 0.0, ['punch', 'rgb'], 1.6),
  S(8.20, 'raw/65.mp4', 3.0, ['shake']),
  S(8.48, 'rev/66.mp4', 0.0, ['ramp']),
  S(8.66, 'raw/49.mp4', 6.0, ['punch', 'blink']),
  S(9.01, 'raw/74.mp4', 4.0, ['shake']),
  S(9.20, 'rev/63.mp4', 0.0, ['punch']),
  S(9.36, 'raw/75.mp4', 6.0, ['shake']),
  S(9.64, 'raw/64.mp4', 9.0, ['ramp', 'rgb']),
  S(9.89, 'rev/50.mp4', 0.0, ['punch', 'blink']),
  S(10.24, 'raw/63.mp4', 8.0, ['freeze', 'flash']),
  S(10.40, 'rev/74.mp4', 0.0, ['shake']),
  S(10.80, 'raw/49.mp4', 7.0, ['punch', 'rgb']),
  S(11.15, 'rev/65.mp4', 0.0, ['shake']),
  S(11.33, 'raw/66.mp4', 12.0, ['flash', 'shake', 'punch']),
  S(11.60, 'rev/64.mp4', 1.0, ['punch', 'blink'], 1.6),
  S(11.87, 'raw/50.mp4', 6.0, ['ramp']),
  S(12.20, 'rev/75.mp4', 0.0, ['shake']),
  S(12.49, 'raw/63.mp4', 10.0, ['punch']),
  S(12.75, 'rev/49.mp4', 2.0, ['rgb', 'blink']),
  S(13.12, 'raw/74.mp4', 8.0, ['shake']),
  S(13.28, 'rev/63.mp4', 2.0, ['punch']),
  S(13.65, 'raw/64.mp4', 13.0, ['freeze', 'rgb']),
  S(13.91, 'rev/66.mp4', 1.5, ['shake']),
  S(14.19, 'raw/49.mp4', 4.6, ['punch', 'blink']),
  S(14.37, 'rev/50.mp4', 1.5, ['shake', 'rgb']),
  S(14.72, 'raw/66.mp4', 12.8, ['flash', 'shake']),
];

const useFonts = () => {
  const [h] = useState(() => delayRender('phonk fonts'));
  useEffect(() => {
    Promise.all([
      new FontFace('PhAnton', `url(${staticFile('fonts/Anton.woff2')})`).load(),
      new FontFace('PhBanner', `url(${staticFile('fonts/Inter-Bold.otf')})`, { weight: '700' }).load(),
    ].map((p) => p.then((f) => document.fonts.add(f)))).catch(() => undefined).finally(() => continueRender(h));
  }, [h]);
};

const Clip: React.FC<{ shot: Shot; dur: number }> = ({ shot, dur }) => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fx = shot.fx ?? [];
  const rate = shot.rate ?? 1;
  const vid = (r: number, src: number) => (
    <OffthreadVideo src={staticFile(`phonk/${shot.file}`)} trimBefore={Math.round(src * fps)} playbackRate={r} muted
      style={{ width: '100%', height: '100%', objectFit: 'cover', objectPosition: `${shot.focus * 100}% 50%` }} />
  );
  let content: React.ReactNode;
  if (fx.includes('freeze')) {
    // freeze-frame + slow zoom (CapCut "freeze")
    content = f < 3 ? vid(1, shot.src) : <Freeze frame={3}>{vid(1, shot.src)}</Freeze>;
  } else if (fx.includes('ramp')) {
    // speed ramp: 2.5x into the beat, then slow motion
    const split = Math.round(dur * 0.35);
    content = f < split ? vid(2.5, shot.src) : <Sequence from={split} layout="none">{vid(0.45, shot.src + (split * 2.5) / fps)}</Sequence>;
  } else if (fx.includes('stutter')) {
    // repeat the same 4 frames three times — the classic build-up stutter
    const loop = 4;
    content = <Freeze frame={f % loop}>{vid(1, shot.src)}</Freeze>;
  } else {
    content = vid(rate, shot.src);
  }

  let scale = 1.0;
  if (fx.includes('punch')) scale *= interpolate(f, [0, 5], [1.32, 1.03], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  if (fx.includes('freeze')) scale *= interpolate(f, [0, dur], [1.0, 1.35], { easing: Easing.out(Easing.quad) });
  if (fx.includes('slow')) scale *= interpolate(f, [0, dur], [1.04, 1.12]);
  if (fx.includes('ramp')) scale *= interpolate(f, [0, dur * 0.35, dur], [1.0, 1.18, 1.08]);
  let dx = 0, dy = 0, rot = 0;
  if (fx.includes('shake') && f < 12) {
    const k = 1 - f / 12;
    dx = (random(`x${shot.at}${f}`) - 0.5) * 100 * k; dy = (random(`y${shot.at}${f}`) - 0.5) * 100 * k; rot = (random(`r${shot.at}${f}`) - 0.5) * 6 * k;
  }
  const grade = shot.before
    ? 'grayscale(.85) contrast(1.15) brightness(.82)'
    : 'contrast(1.28) saturate(1.25) brightness(.95)';
  const rgb = fx.includes('rgb') ? interpolate(f, [0, 7], [22, 0], { extrapolateRight: 'clamp' }) : 0;
  const blur = fx.includes('ramp') ? interpolate(f, [0, dur * 0.35, dur * 0.45], [0, 6, 0], { extrapolateRight: 'clamp' }) : 0;

  const layer = (filter: string, tx: number, blend?: React.CSSProperties['mixBlendMode']) => (
    <AbsoluteFill style={{ filter, transform: `translateX(${tx}px)`, mixBlendMode: blend }}>{content}</AbsoluteFill>
  );
  return (
    <AbsoluteFill style={{ background: 'black' }}>
      <AbsoluteFill style={{ transform: `translate(${dx}px,${dy}px) rotate(${rot}deg) scale(${scale})`, filter: `${grade} blur(${blur}px)` }}>
        {rgb > 0.5 ? (
          <>
            {layer('url(#ph-r)', rgb, 'screen')}
            {layer('url(#ph-g)', 0, 'screen')}
            {layer('url(#ph-b)', -rgb, 'screen')}
          </>
        ) : content}
      </AbsoluteFill>
      {/* cold teal-orange tint on the "after" part */}
      {!shot.before && <AbsoluteFill style={{ background: 'linear-gradient(180deg, rgba(0,60,90,.22), rgba(0,0,0,0) 45%, rgba(255,120,0,.10))', mixBlendMode: 'overlay' }} />}
      {fx.includes('blink') && f < 2 && <AbsoluteFill style={{ background: 'black' }} />}
      {fx.includes('flash') && <AbsoluteFill style={{ background: 'white', opacity: interpolate(f, [0, 5], [0.95, 0], { extrapolateRight: 'clamp' }) }} />}
    </AbsoluteFill>
  );
};

const Banner: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const out = interpolate(f, [Math.round(6.3 * fps), Math.round(6.45 * fps)], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top: 150, left: 0, right: 0, display: 'flex', justifyContent: 'center', opacity: out }}>
      <div style={{ background: 'white', color: '#111', fontFamily: 'PhBanner', fontWeight: 700, fontSize: 44, padding: '14px 28px', borderRadius: 14, maxWidth: 900, textAlign: 'center', lineHeight: 1.2 }}>
        my car before vs after the build btw:
      </div>
    </div>
  );
};

const Outro: React.FC = () => {
  const f = useCurrentFrame();
  const { fps } = useVideoConfig();
  const dur = Math.round((PH_SECONDS - OUTRO) * fps);
  const inP = interpolate(f, [0, 10], [0, 1], { extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
  const sweep = interpolate(f, [8, 40], [-60, 160], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const fade = interpolate(f, [dur - 12, dur], [1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shake = f < 8 ? (1 - f / 8) * 16 : 0;
  return (
    <AbsoluteFill style={{ background: 'radial-gradient(ellipse at 50% 50%, #1c1404 0%, #000 65%)', opacity: fade }}>
      {/* rising gold sparks */}
      {Array.from({ length: 70 }).map((_, i) => {
        const x = random(`px${i}`) * 1080;
        const speed = 120 + random(`ps${i}`) * 380;
        const y = 1920 - ((random(`py${i}`) * 1920 + f * speed / fps) % 2100);
        const s = 2 + random(`pz${i}`) * 5;
        return <div key={i} style={{ position: 'absolute', left: x, top: y, width: s, height: s * 2.2, borderRadius: s, background: '#ffcf5a', boxShadow: '0 0 12px 3px rgba(255,190,60,.8)', opacity: 0.35 + 0.65 * random(`po${i}`) }} />;
      })}
      <AbsoluteFill style={{ justifyContent: 'center', alignItems: 'center', transform: `translate(${(random(`ox${f}`) - .5) * shake}px, ${(random(`oy${f}`) - .5) * shake}px) scale(${1.25 - 0.25 * inP + f * 0.0015})` }}>
        <div style={{ position: 'relative', fontFamily: 'PhAnton', fontSize: 230, letterSpacing: 6, opacity: inP,
          background: 'linear-gradient(180deg, #fff7d6 0%, #f6d77a 28%, #c9922e 52%, #7a4e10 70%, #f2cf6d 100%)', WebkitBackgroundClip: 'text', color: 'transparent',
          filter: 'drop-shadow(0 0 22px rgba(255,190,60,.55)) drop-shadow(0 6px 2px rgba(0,0,0,.8))' }}>
          AYOMIDE
          {/* light sweep across the metal */}
          <div style={{ position: 'absolute', inset: 0, background: `linear-gradient(105deg, transparent ${sweep - 12}%, rgba(255,255,255,.85) ${sweep}%, transparent ${sweep + 12}%)`, WebkitBackgroundClip: 'text', color: 'transparent', mixBlendMode: 'screen' }}>AYOMIDE</div>
        </div>
      </AbsoluteFill>
      {f < 5 && <AbsoluteFill style={{ background: 'white', opacity: 1 - f / 5 }} />}
    </AbsoluteFill>
  );
};

export const PhonkCar: React.FC = () => {
  useFonts();
  const { fps } = useVideoConfig();
  const s = (x: number) => Math.round(x * fps);
  return (
    <AbsoluteFill style={{ background: 'black' }}>
      <svg width="0" height="0" style={{ position: 'absolute' }}>
        <filter id="ph-r"><feColorMatrix type="matrix" values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id="ph-g"><feColorMatrix type="matrix" values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0" /></filter>
        <filter id="ph-b"><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0" /></filter>
      </svg>
      {SHOTS.map((sh, i) => {
        const from = s(sh.at);
        const to = s(SHOTS[i + 1]?.at ?? OUTRO);
        return <Sequence key={i} from={from} durationInFrames={to - from}><Clip shot={sh} dur={to - from} /></Sequence>;
      })}
      <Sequence durationInFrames={s(6.45)}><Banner /></Sequence>
      <Sequence from={s(OUTRO)}><Outro /></Sequence>
      {/* letterbox vignette for the cinematic feel */}
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)', pointerEvents: 'none' }} />
      <Audio src={staticFile('phonk/song.wav')} />
    </AbsoluteFill>
  );
};
