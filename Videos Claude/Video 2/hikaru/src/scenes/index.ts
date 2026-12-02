import React from 'react';
import * as S1 from './S1';
import * as S2 from './S2';
import * as S3 from './S3';

export const SCENES = {...S1, ...S2, ...S3} as unknown as Record<string, React.FC<{d: number}>>;
