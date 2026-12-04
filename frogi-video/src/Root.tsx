import React from 'react';
import { Composition } from 'remotion';
import { FrogiAd } from './FrogiAd';
import { FrogiAdPro } from './Pro';
import { BeatEdit, EDIT_FPS, EDIT_SECONDS } from './BeatEdit';
import { Edit2, E2_FPS, E2_SECONDS } from './Edit2';
import { BannerTutorial, TUT_FPS, TUT_TOTAL } from './Tutorial';
import { BuildIt, BUILD_FPS, BUILD_PROJECTS } from './BuildIt';
import { FrogiShort, SHORT_FPS, SHORT_SECONDS } from './Short';
import { Runaway, RUN_FPS, RUN_SECONDS } from './Runaway';
import { Reveal, REVEAL_FPS, REVEAL_SECONDS } from './Reveal';
import { Comparison, CMP_FPS, CMP_SECONDS } from './Comparison';
import { Facts, FACTS_FPS, FACTS_SECONDS } from './Facts';
import { PhonkCar, PH_FPS, PH_SECONDS } from './PhonkCar';
import { AlgoExplainer, ALGO_FPS, ALGO_SECONDS } from './Algo';
import { AuraEdit, AURA_FPS, AURA_SECONDS } from './Aura';
import { AuraEdit2, AURA2_FPS, AURA2_SECONDS } from './Aura2';
import { PRO_TOTAL_FRAMES } from './proScenes';
import { FPS, HEIGHT, WIDTH, totalFrames } from './scenes';

export const Root: React.FC = () => (
  <>
    {/* Bold, bouncy captions */}
    <Composition
      id="FrogiAd"
      component={FrogiAd}
      durationInFrames={totalFrames('playful')}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ variant: 'playful' as const }}
    />
    {/* Grown-up: terminal intro, clean captions, calmer motion */}
    <Composition
      id="FrogiAdClean"
      component={FrogiAd}
      durationInFrames={totalFrames('clean')}
      fps={FPS}
      width={WIDTH}
      height={HEIGHT}
      defaultProps={{ variant: 'clean' as const }}
    />
    {/* Pro: phone on a premium backdrop, editorial headlines */}
    <Composition id="FrogiAdPro" component={FrogiAdPro} durationInFrames={PRO_TOTAL_FRAMES} fps={FPS} width={WIDTH} height={HEIGHT} />
    {/* Beat-synced personal edit (media in public/edit/, not committed) */}
    <Composition id="BeatEdit" component={BeatEdit} durationInFrames={Math.round(EDIT_SECONDS * EDIT_FPS)} fps={EDIT_FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Edit2" component={Edit2} durationInFrames={Math.round(E2_SECONDS * E2_FPS)} fps={E2_FPS} width={WIDTH} height={HEIGHT} />
    {/* Same edit with CapCut-style velocity (speed ramps + smooth slow-mo + motion blur + glow) */}
    <Composition id="Edit2Velocity" component={Edit2} durationInFrames={Math.round(E2_SECONDS * E2_FPS)} fps={E2_FPS} width={WIDTH} height={HEIGHT} defaultProps={{ velocity: true }} />
    <Composition id="BannerTutorial" component={BannerTutorial} durationInFrames={TUT_TOTAL} fps={TUT_FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="BuildIt" component={BuildIt} durationInFrames={Math.round(BUILD_PROJECTS['glow-card'].total * BUILD_FPS)} fps={BUILD_FPS} width={WIDTH} height={HEIGHT} defaultProps={{ project: 'glow-card' as const }} />
    <Composition id="BuildNeon" component={BuildIt} durationInFrames={Math.round(BUILD_PROJECTS['neon-text'].total * BUILD_FPS)} fps={BUILD_FPS} width={WIDTH} height={HEIGHT} defaultProps={{ project: 'neon-text' as const }} />
    <Composition id="FrogiShort" component={FrogiShort} durationInFrames={Math.round(SHORT_SECONDS * SHORT_FPS)} fps={SHORT_FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Runaway" component={Runaway} durationInFrames={Math.round(RUN_SECONDS * RUN_FPS)} fps={RUN_FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Reveal" component={Reveal} durationInFrames={Math.round(REVEAL_SECONDS * REVEAL_FPS)} fps={REVEAL_FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Comparison" component={Comparison} durationInFrames={Math.round(CMP_SECONDS * CMP_FPS)} fps={CMP_FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="Facts" component={Facts} durationInFrames={Math.round(FACTS_SECONDS * FACTS_FPS)} fps={FACTS_FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="PhonkCar" component={PhonkCar} durationInFrames={Math.round(PH_SECONDS * PH_FPS)} fps={PH_FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="AlgoExplainer" component={AlgoExplainer} durationInFrames={Math.round(ALGO_SECONDS * ALGO_FPS)} fps={ALGO_FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="AuraEdit" component={AuraEdit} durationInFrames={Math.round(AURA_SECONDS * AURA_FPS)} fps={AURA_FPS} width={WIDTH} height={HEIGHT} />
    <Composition id="AuraEdit2" component={AuraEdit2} durationInFrames={Math.round(AURA2_SECONDS * AURA2_FPS)} fps={AURA2_FPS} width={WIDTH} height={HEIGHT} />
  </>
);
