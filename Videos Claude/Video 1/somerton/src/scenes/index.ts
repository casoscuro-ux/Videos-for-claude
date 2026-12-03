import React from 'react';
import {shots} from '../timeline';
import * as S1 from './s1';
import * as S2 from './s2';
import * as S3 from './s3';
import * as S4 from './s4';
import * as S5 from './s5';

const ALL: Record<string, unknown> = {...S1, ...S2, ...S3, ...S4, ...S5};
const Missing: React.FC<{d: number}> = () => React.createElement('div', {style: {background: '#400', width: '100%', height: '100%'}});

export const SCENES: Record<string, React.FC<{d: number}>> = Object.fromEntries(shots.map((s) => [s.id, (ALL[s.id] as React.FC<{d: number}>) ?? Missing]));
