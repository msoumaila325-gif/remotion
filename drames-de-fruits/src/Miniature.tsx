import {AbsoluteFill} from 'remotion';
import {Plateau} from './Episode1';
import {contour, POLICE} from './police';
import {type Plan} from './scenario';

const plan: Plan = {
	at: 0,
	cam: [[-0.05, 2.0, 9.6], [-0.05, 2.0, 9.6]],
	cible: [[-0.05, 1.75, 0], [-0.05, 1.75, 0]],
	seuls: ['clemence', 'bastien'],
	jeu: {
		clemence: {brow: 1, smile: -0.7, ouvert: 0.85, tears: 1, look: [0.6, 0.1], pose: 'ciel'},
		bastien: {brow: -1, browUp: 1, smile: -1, ouvert: 0.4, look: [-0.7, 0], pose: 'joues'},
	},
};

export const Miniature: React.FC = () => (
	<AbsoluteFill>
		<Plateau frame={40} plan={plan} duree={1} qualite={1} />
		<AbsoluteFill style={{background: 'radial-gradient(ellipse at 50% 50%, transparent 50%, rgba(40,8,24,.55) 100%)'}} />
		<div style={{position: 'absolute', top: 150, width: '100%', textAlign: 'center', fontFamily: POLICE, fontSize: 150, lineHeight: 1, color: '#ffd24a', ...contour(28)}}>IL LUI A MENTI 3 ANS</div>
		<div style={{position: 'absolute', top: 1390, width: '100%', textAlign: 'center', fontFamily: POLICE, color: '#fff'}}><span style={{fontSize: 70, background: '#d3213c', padding: '18px 44px 22px', borderRadius: 24}}>Gros Pépins, épisode 1</span></div>
	</AbsoluteFill>
);
