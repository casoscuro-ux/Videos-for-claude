import React from 'react';
import {shots} from '../timeline';
import * as S1 from './s1';
import * as S2 from './s2';

const ALL: Record<string, unknown> = {...S1, ...S2};
const Missing: React.FC<{d: number}> = () => React.createElement('div', {style: {background: '#400', width: '100%', height: '100%'}});

export const SCENES: Record<string, React.FC<{d: number}>> = Object.fromEntries(shots.map((s) => [s.id, (ALL[s.id] as React.FC<{d: number}>) ?? Missing]));
