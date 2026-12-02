import React from 'react';
import * as A from './A';
import * as B from './B';

export const SCENES = {...A, ...B} as unknown as Record<string, React.FC<{d: number}>>;
