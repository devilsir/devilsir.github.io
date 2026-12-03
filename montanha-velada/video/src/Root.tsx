import React from 'react';
import { Composition } from 'remotion';
import { Movie } from './Video';
// @ts-ignore
import { FPS, TOTAL } from './engine/script.js';

export const Root: React.FC = () => (
  <>
    <Composition id="ParteI" component={Movie} defaultProps={{ partId: 'ParteI' }} durationInFrames={TOTAL * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="ParteII" component={Movie} defaultProps={{ partId: 'ParteII' }} durationInFrames={TOTAL * FPS} fps={FPS} width={1920} height={1080} />
    <Composition id="ParteIII" component={Movie} defaultProps={{ partId: 'ParteIII' }} durationInFrames={TOTAL * FPS} fps={FPS} width={1920} height={1080} />
  </>
);
