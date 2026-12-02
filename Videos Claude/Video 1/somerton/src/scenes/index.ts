import React from 'react';
import {shots} from '../timeline';
import * as A from './A';
import * as B from './B';
import * as C from './C';
import * as D from './D';
import * as E from './E';

const ALL: Record<string, unknown> = {...A, ...B, ...C, ...D, ...E};

export const SCENES: Record<string, React.FC<{d: number}>> = Object.fromEntries(
	shots.map((s) => [s.id, (ALL[s.id] as React.FC<{d: number}>) ?? ((p: {d: number}) => React.createElement(A.Placeholder, {...p, id: s.id}))]),
);
