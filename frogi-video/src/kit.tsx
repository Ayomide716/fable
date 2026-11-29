// Shared look for the faceless explainer videos: fonts, kinetic text, background, grain.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Easing, continueRender, delayRender, interpolate, staticFile, useCurrentFrame } from 'remotion';

export const F = { head: 'KitHead', headMed: 'KitHeadMed', body: 'KitBody', bodyMed: 'KitBodyMed', bodySemi: 'KitBodySemi', mono: 'KitMono' };
export const C = { bg: '#07090f', ink: '#f4f6fb', soft: 'rgba(244,246,251,.62)', faint: 'rgba(244,246,251,.35)', accent: '#2BA8E8', accent2: '#8B7CF6', warm: '#F5B84B' };

export const useKitFonts = () => {
  const [h] = useState(() => delayRender('kit fonts'));
  useEffect(() => {
    const list: [string, string, string][] = [
      [F.head, 'SpaceGrotesk-Bold.woff2', '700'], [F.headMed, 'SpaceGrotesk-Medium.woff2', '500'],
      [F.body, 'Geist-Regular.woff2', '400'], [F.bodyMed, 'Geist-Medium.woff2', '500'], [F.bodySemi, 'Geist-SemiBold.woff2', '600'],
      [F.mono, 'GeistMono-Regular.woff2', '400'],
    ];
    Promise.all(list.map(([n, file, w]) => new FontFace(n, `url(${staticFile('fonts/' + file)})`, { weight: w }).load().then((f) => document.fonts.add(f))))
      .catch(() => undefined).finally(() => continueRender(h));
  }, [h]);
};

// Words rise out of a mask one after another.
export const Kinetic: React.FC<{ text: string; size: number; font?: string; color?: string; delay?: number; stagger?: number; align?: 'center' | 'left'; lh?: number; spacing?: number; out?: number }> = ({
  text, size, font = F.head, color = C.ink, delay = 0, stagger = 3, align = 'center', lh = 1.02, spacing = -0.03, out,
}) => {
  const f = useCurrentFrame();
  const lines = text.split('\n');
  let k = 0;
  const outP = out === undefined ? 0 : interpolate(f, [out, out + 10], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.in(Easing.cubic) });
  return (
    <div style={{ textAlign: align, fontFamily: font, fontSize: size, lineHeight: lh, letterSpacing: `${spacing}em`, color }}>
      {lines.map((line, li) => (
        <div key={li} style={{ display: 'flex', flexWrap: 'wrap', justifyContent: align === 'center' ? 'center' : 'flex-start', gap: `0 ${size * 0.26}px` }}>
          {line.split(' ').map((w, wi) => {
            const i = k++;
            const p = interpolate(f, [delay + i * stagger, delay + i * stagger + 14], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: Easing.out(Easing.cubic) });
            return (
              <span key={wi} style={{ display: 'inline-block', overflow: 'hidden', paddingBottom: size * 0.08 }}>
                <span style={{ display: 'inline-block', transform: `translateY(${(1 - p) * 110 - outP * 40}%)`, opacity: 1 - outP }}>{w}</span>
              </span>
            );
          })}
        </div>
      ))}
    </div>
  );
};

export const Backdrop: React.FC<{ tint?: string }> = ({ tint = 'rgba(43,168,232,.10)' }) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill style={{ background: C.bg }}>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 85% 55% at 50% ${42 + Math.sin(f / 90) * 3}%, ${tint}, transparent 70%)` }} />
      <AbsoluteFill style={{ background: 'radial-gradient(ellipse at center, transparent 55%, rgba(0,0,0,.55) 100%)' }} />
    </AbsoluteFill>
  );
};

export const Grain: React.FC<{ opacity?: number }> = ({ opacity = 0.06 }) => {
  const f = useCurrentFrame();
  return (
    <svg width="1080" height="1920" style={{ position: 'absolute', inset: 0, opacity, mixBlendMode: 'overlay', pointerEvents: 'none' }}>
      <filter id="kitgrain"><feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed={f % 10} /></filter>
      <rect width="100%" height="100%" filter="url(#kitgrain)" />
    </svg>
  );
};

export const fmt = (n: number) => (n >= 1e9 ? `${+(n / 1e9).toFixed(n < 1e10 ? 1 : 0)}B` : n >= 1e6 ? `${Math.round(n / 1e6)}M` : n >= 1e3 ? `${Math.round(n / 1e3)}K` : `${Math.round(n)}`);
