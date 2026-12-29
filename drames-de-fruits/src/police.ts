import {loadFont} from '@remotion/fonts';
import {staticFile} from 'remotion';

export const POLICE = 'Lilita One';
loadFont({family: POLICE, url: staticFile('lilita.woff2'), weight: '400'});
export const contour = (n: number, color = '#1a0b12') => ({
	WebkitTextStroke: `${n}px ${color}`,
	paintOrder: 'stroke fill' as const,
	strokeLinejoin: 'round' as const,
});
