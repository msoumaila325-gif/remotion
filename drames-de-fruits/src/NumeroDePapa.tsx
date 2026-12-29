import {Audio, Video} from '@remotion/media';
import {AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {contour, POLICE} from './police';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const COUPE = 0.75; // secondes retirées au début du clip 2

// Temps en secondes dans le montage final
const TEXTES = [
	{de: 0, a: 1.5, texte: 'Papa…', voix: 'nora'},
	{de: 1.95, a: 3.1, texte: 'Ça fait un an.', voix: 'nora'},
	{de: 3.55, a: 5.5, texte: "Je sais que tu n'entends pas.", voix: 'nora'},
	{de: 6.1, a: 7.8, texte: 'Mais tu me manques.', voix: 'nora'},
	{de: 8 + 1.55 - COUPE, a: 8 + 2.7 - COUPE, texte: 'Nora…', voix: 'papa'},
	{de: 8 + 3.15 - COUPE, a: 8 + 4.9 - COUPE, texte: "Arrête d'appeler.", voix: 'papa'},
];

const SousTitre: React.FC<{texte: string; voix: string}> = ({texte, voix}) => {
	const frame = useCurrentFrame();
	return (
		<div style={{position: 'absolute', left: 80, right: 80, top: 1330, textAlign: 'center', textWrap: 'balance', fontFamily: POLICE, fontSize: 84, lineHeight: 1.1, color: voix === 'papa' ? '#8fd0ff' : '#ffffff', opacity: interpolate(frame, [0, 3], [0, 1], clamp), scale: interpolate(frame, [0, 5], [0.92, 1], {...clamp, easing: Easing.out(Easing.cubic)}), ...contour(16, '#14100c')}}>
			{texte}
		</div>
	);
};

const Accroche: React.FC = () => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	return (
		<div style={{position: 'absolute', left: 70, right: 70, top: 230, textAlign: 'center', opacity: interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], clamp)}}>
			<span style={{display: 'inline-block', fontFamily: POLICE, fontSize: 62, lineHeight: 1.15, color: '#1b130c', background: '#ffd27a', borderRadius: 24, padding: '22px 40px 26px', textWrap: 'balance'}}>Chaque soir, elle appelle son père mort</span>
		</div>
	);
};

const Fin: React.FC = () => {
	const frame = useCurrentFrame();
	return (
		<AbsoluteFill style={{background: '#0b0f18', alignItems: 'center', justifyContent: 'center', fontFamily: POLICE, textAlign: 'center', color: '#fff'}}>
			<div style={{fontSize: 132, lineHeight: 1.02, width: 900, color: '#ffd27a', opacity: interpolate(frame, [2, 12], [0, 1], clamp), scale: interpolate(frame, [0, 60], [0.96, 1.03], clamp)}}>Le numéro de papa</div>
			<div style={{fontSize: 64, marginTop: 44, opacity: interpolate(frame, [18, 28], [0, 1], clamp)}}>À suivre…</div>
		</AbsoluteFill>
	);
};

export const NumeroDePapa: React.FC = () => {
	const {fps} = useVideoConfig();
	const s = (t: number) => Math.round(t * fps);
	const plein = {width: '100%', height: '100%', objectFit: 'cover'} as const;
	return (
		<AbsoluteFill style={{background: '#0b0f18'}}>
			<Sequence name="Clip 1" durationInFrames={s(8)}><Video src={staticFile('nora/clip1.mp4')} style={plein} /></Sequence>
			<Sequence name="Clip 2" from={s(8)} durationInFrames={s(8 - COUPE)}><Video src={staticFile('nora/clip2.mp4')} trimBefore={s(COUPE)} style={plein} /></Sequence>
			<AbsoluteFill style={{background: 'linear-gradient(transparent 58%, rgba(10,8,6,.55) 82%)'}} />
			<Sequence name="Accroche" durationInFrames={s(3.1)} layout="none"><Accroche /></Sequence>
			{TEXTES.map((x) => <Sequence key={x.texte} name={x.texte} from={s(x.de)} durationInFrames={s(x.a) - s(x.de)} layout="none"><SousTitre texte={x.texte} voix={x.voix} /></Sequence>)}
			<Sequence name="Fin" from={s(16 - COUPE)}><Fin /></Sequence>
			<Audio src={staticFile('nora/tension.wav')} volume={0.7} />
		</AbsoluteFill>
	);
};
