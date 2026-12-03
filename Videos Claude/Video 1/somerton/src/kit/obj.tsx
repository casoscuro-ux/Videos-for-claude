import React, {createContext, useContext} from 'react';
import {AbsoluteFill} from 'remotion';
import {W, H} from './paper';

// Two-pass drawing per layer: every object's shadow first, then every object's body with its outline.
// So a shadow can never sit on top of any outline or of another object.
type Pass = 'shadow' | 'body';
const PassCtx = createContext<Pass>('body');
export const usePass = () => useContext(PassCtx);

export const EDGE_C = '#fff8ec';
const RADII = [3, 4, 5, 6, 7, 8];

export const ObjDefs: React.FC<{shadow?: string}> = ({shadow = '#1a0f4a'}) => (
	<defs>
		{RADII.map((r) => (
			<React.Fragment key={r}>
				{/* body: white outline around the whole silhouette + the artwork */}
				<filter id={`ol${r}`} x="-25%" y="-25%" width="150%" height="150%">
					<feMorphology in="SourceAlpha" operator="dilate" radius={r} result="d" />
					<feFlood floodColor={EDGE_C} />
					<feComposite in2="d" operator="in" result="e" />
					<feMerge>
						<feMergeNode in="e" />
						<feMergeNode in="SourceGraphic" />
					</feMerge>
				</filter>
				{/* shadow: silhouette (incl. outline) in shadow colour only */}
				<filter id={`sh${r}`} x="-25%" y="-25%" width="150%" height="150%">
					<feMorphology in="SourceAlpha" operator="dilate" radius={r} result="d" />
					<feFlood floodColor={shadow} />
					<feComposite in2="d" operator="in" />
				</filter>
			</React.Fragment>
		))}
	</defs>
);

// A physical object. r = outline radius (half the outline width).
// drop: paper-layer shadow offset (on the wall behind). cast: projected floor shadow from contact line y=floor.
export const Obj: React.FC<{r?: number; drop?: [number, number]; dropO?: number; cast?: {floor: number; sx: number; sy?: number; o?: number}; children: React.ReactNode}> = ({r = 6, drop = [6, 9], dropO = 0.3, cast, children}) => {
	const pass = usePass();
	if (pass === 'shadow') {
		return (
			<>
				{dropO > 0 && (
					<g transform={`translate(${drop[0]} ${drop[1]})`} opacity={dropO} filter={`url(#sh${r})`}>
						{children}
					</g>
				)}
				{cast && (
					<g opacity={cast.o ?? 0.35} filter={`url(#sh${r})`} transform={`matrix(1 0 ${-cast.sx} ${cast.sy ?? 0.18} ${cast.sx * cast.floor} ${cast.floor * (1 - (cast.sy ?? 0.18))})`}>
						{children}
					</g>
				)}
			</>
		);
	}
	return <g filter={`url(#ol${r})`}>{children}</g>;
};

// Renders children in the shadow pass, then in the body pass. Plain art (walls, floors) goes in `under`.
export const Passes: React.FC<{under?: React.ReactNode; over?: React.ReactNode; children?: React.ReactNode}> = ({under, over, children}) => (
	<>
		{under}
		<PassCtx.Provider value="shadow">{children}</PassCtx.Provider>
		<PassCtx.Provider value="body">{children}</PassCtx.Provider>
		{over}
	</>
);

// Only drawn in the body pass (for non-object art that lives among objects, e.g. glows).
export const BodyOnly: React.FC<{children: React.ReactNode}> = ({children}) => (usePass() === 'body' ? <>{children}</> : null);

// Screen-space vignette
export const Vignette: React.FC<{o?: number; color?: string}> = ({o = 0.55, color = '#120830'}) => (
	<AbsoluteFill style={{pointerEvents: 'none'}}>
		<svg width={W} height={H}>
			<defs>
				<radialGradient id="vig" cx="50%" cy="48%" r="75%">
					<stop offset="0.55" stopColor={color} stopOpacity={0} />
					<stop offset="1" stopColor={color} stopOpacity={o} />
				</radialGradient>
			</defs>
			<rect width={W} height={H} fill="url(#vig)" />
		</svg>
	</AbsoluteFill>
);
