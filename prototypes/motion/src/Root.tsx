import React from 'react';
import { Composition } from 'remotion';
import { Lage, DURATION } from './Lage';

export const RemotionRoot: React.FC = () => (
  <Composition id="Lage" component={Lage} durationInFrames={DURATION} fps={30} width={1920} height={1080} />
);
