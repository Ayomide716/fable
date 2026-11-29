// "Move your mouse slowly…" — a real web page (out/reveal.html) recorded frame by frame, with minimal captions.
import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Audio, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';

export const REVEAL_FPS = 30;
export const REVEAL_SECONDS = 15.5;
const FONT = 'RevealDisplay';

const useFont = () => {
  const [h] = useState(() => delayRender('reveal font'));
  useEffect(() => {
    new FontFace(FONT, `url(${staticFile('fonts/InterDisplay-Bold.otf')})`, { weight: '700' })
      .load().then((f) => document.fonts.add(f)).catch(() => undefined).finally(() => continueRender(h));
  }, [h]);
};

const Line: React.FC<{ text: string; dur: number; top?: number; size?: number; dim?: boolean }> = ({ text, dur, top = 190, size = 54, dim }) => {
  const f = useCurrentFrame();
  const o = interpolate(f, [0, 10, dur - 10, dur], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const y = interpolate(f, [0, 14], [12, 0], { extrapolateRight: 'clamp' });
  return (
    <div style={{ position: 'absolute', top, left: 70, right: 70, textAlign: 'center', fontFamily: FONT, fontWeight: 700, fontSize: size, letterSpacing: -1, lineHeight: 1.15, whiteSpace: 'pre-line', color: dim ? 'rgba(255,255,255,.55)' : 'rgba(255,255,255,.92)', opacity: o, transform: `translateY(${y}px)` }}>
      {text}
    </div>
  );
};

export const Reveal: React.FC = () => {
  useFont();
  const { fps } = useVideoConfig();
  const s = (x: number) => Math.round(x * fps);
  return (
    <AbsoluteFill style={{ background: '#050507' }}>
      <OffthreadVideo src={staticFile('build/reveal-page.mp4')} muted style={{ width: '100%', height: '100%' }} />
      <Sequence from={s(0.2)} durationInFrames={s(2.6)}><Line text="Move your mouse slowly…" dur={s(2.6)} /></Sequence>
      <Sequence from={s(11.4)} durationInFrames={s(2.1)}><Line text={"No libraries.\nJust CSS + a little JS."} dur={s(2.1)} /></Sequence>
      <Sequence from={s(13.5)} durationInFrames={s(2.0)}>
        <Line text="Episode 1 · Websites that react to you" dur={s(2.0)} />
        <Line text="Comment “CODE” for the code" dur={s(2.0)} top={340} size={38} dim />
      </Sequence>
      <Audio src={staticFile('build/reveal-sfx.wav')} />
    </AbsoluteFill>
  );
};
