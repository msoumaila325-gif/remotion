import {Audio} from '@remotion/media';
import {ThreeCanvas} from '@remotion/three';
import {useThree} from '@react-three/fiber';
import {useLayoutEffect, useMemo} from 'react';
import {AbsoluteFill, Easing, interpolate, Sequence, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import * as THREE from 'three';
import {RoomEnvironment} from 'three/examples/jsm/environments/RoomEnvironment.js';
import {Decor} from './Decor';
import type {FruitName} from './fruits';
import {Personnage, type Etat} from './Personnage';
import {contour, POLICE} from './police';
import {debut, fin, lines, PLACE, PLANS, type Plan, type V3} from './scenario';
import timing from './timing.json';

const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const lerp3 = (a: V3, b: V3, p: number) => a.map((v, i) => v + (b[i] - v) * p) as V3;

const Camera: React.FC<{pos: V3; cible: V3; fov: number}> = ({pos, cible, fov}) => {
	const {camera, scene, gl} = useThree();
	useLayoutEffect(() => {
		const pm = new THREE.PMREMGenerator(gl);
		scene.environment = pm.fromScene(new RoomEnvironment(), 0.04).texture;
		scene.environmentIntensity = 0.35;
	}, [gl, scene]);
	const cam = camera as THREE.PerspectiveCamera;
	cam.position.set(...pos);
	cam.fov = fov;
	cam.near = 0.1;
	cam.far = 60;
	cam.lookAt(...cible);
	cam.updateProjectionMatrix();
	return null;
};

// La lumière principale suit la caméra, comme sur un plateau de tournage.
const Lumiere: React.FC<{pos: V3; cible: V3}> = ({pos, cible}) => {
	const target = useMemo(() => new THREE.Object3D(), []);
	target.position.set(...cible);
	target.updateMatrixWorld();
	const dir = new THREE.Vector3(pos[0] - cible[0], 0, pos[2] - cible[2]).normalize();
	const cote = new THREE.Vector3(dir.z, 0, -dir.x);
	const k = new THREE.Vector3(...cible).addScaledVector(dir, 4.5).addScaledVector(cote, -3).add(new THREE.Vector3(0, 5, 0));
	const b = new THREE.Vector3(...cible).addScaledVector(dir, -3.5).addScaledVector(cote, 3).add(new THREE.Vector3(0, 4, 0));
	return (
		<>
			<hemisphereLight args={['#fff3e0', '#b98a6a', 1.0]} />
			<primitive object={target} />
			<directionalLight position={k} target={target} intensity={2.3} color="#fff0d8" castShadow shadow-mapSize={[1024, 1024]} shadow-bias={-0.0006} shadow-normalBias={0.03} shadow-radius={5} shadow-camera-left={-5} shadow-camera-right={5} shadow-camera-top={6} shadow-camera-bottom={-5} shadow-camera-far={22} />
			<directionalLight position={b} target={target} intensity={1.7} color="#ffc4dc" />
		</>
	);
};

export const Plateau: React.FC<{frame: number; plan: Plan; duree: number; qualite: number}> = ({frame, plan, duree, qualite}) => {
	const {width, height, fps} = useVideoConfig();
	const t = frame / fps;
	const local = frame - plan.at;
	const p = plan.zoom === 'choc'
		? interpolate(local, [0, 9], [0, 0.9], {...clamp, easing: Easing.out(Easing.cubic)}) + interpolate(local, [9, Math.max(10, duree)], [0, 0.1], clamp)
		: interpolate(local, [0, duree], [0, 1], clamp);
	const tremble = plan.choc ? plan.choc * 0.09 * Math.exp(-local / 5) : 0;
	const cible = lerp3(plan.cible[0], plan.cible[1], p);
	const pos = lerp3(plan.cam[0], plan.cam[1], p);
	const main: V3 = [Math.sin(t * 1.1) * 0.02, Math.sin(t * 1.5) * 0.015, 0];
	const secoue: V3 = [Math.sin(local * 2.7) * tremble, Math.cos(local * 3.3) * tremble, 0];
	const ouverture = interpolate(frame, [debut('charlotte1') - 7, debut('charlotte1') + 1], [0, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const marche = interpolate(frame, [debut('charlotte1'), debut('clemence1') - 4], [11.6, 8.3], clamp);
	const visibles = plan.seuls ?? (Object.keys(PLACE) as FruitName[]);

	return (
		<ThreeCanvas dpr={qualite} width={width} height={height} shadows={{type: THREE.PCFSoftShadowMap}} gl={{antialias: true, toneMapping: THREE.ACESFilmicToneMapping, toneMappingExposure: 0.92}} camera={{fov: 35}}>
			<color attach="background" args={['#f3dfc3']} />
			<fog attach="fog" args={['#f7dcc0', 9, 30]} />
			<Camera pos={lerp3(pos, [pos[0] + main[0] + secoue[0], pos[1] + main[1] + secoue[1], pos[2]], 1)} cible={[cible[0] + secoue[0], cible[1] + secoue[1], cible[2]]} fov={35} />
			<Lumiere pos={pos} cible={cible} />
			<Decor t={t} porte={ouverture} choc={plan.choc ?? 0} />
			{visibles.map((name) => {
				const h = plan.jeu[name] ?? {};
				const parle = lines.find((l) => l.who === name && frame >= l.start && frame < l.start + l.frames);
				let bouche = h.ouvert ?? 0;
				if (parle) {
					const i = frame - parle.start;
					const m = parle.mouth;
					bouche = Math.min(1, ((m[i - 1] ?? 0) + 2 * (m[i] ?? 0) + (m[i + 1] ?? 0)) / 4) * 0.82;
				} else if (h.ouvert) {
					bouche = h.ouvert * interpolate(local, [0, 5], [0.2, 1], clamp);
				}
				const decal = {clemence: 0, bastien: 31, charlotte: 57, mamie: 13, citron: 44}[name];
				const c = (frame + decal) % 97;
				const cligne = c < 6 ? 1 - Math.abs(c - 3) / 3 : 0;
				const place = PLACE[name];
				const entre = name === 'charlotte' && frame < debut('clemence1') - 4;
				const position: V3 = entre
					? [0, Math.abs(Math.sin(frame * 0.45)) * 0.12, marche]
					: [place.p[0], place.p[1] + bouche * 0.02 + (plan.zoom === 'choc' ? 0.22 * Math.max(0, Math.sin(Math.min(1, local / 8) * Math.PI)) : 0), place.p[2]];
				const regard = h.look ?? [0, 0];
				const e: Etat = {
					mouth: bouche,
					smile: h.smile ?? 0,
					brow: h.brow ?? 0,
					browUp: Math.min(1, (h.browUp ?? 0) + bouche * 0.25),
					lid: Math.max(h.lid ?? 0.08, cligne),
					look: [regard[0] + Math.sin(t * 0.9 + decal) * 0.06, regard[1]],
					pose: h.pose ?? 'repos',
					tears: h.tears ?? 0,
					sweat: h.sweat ?? 0,
					t,
				};
				return <Personnage key={name} name={name} e={e} position={position} rotY={place.r + (parle ? Math.sin(t * 3.1) * 0.05 : 0)} lean={parle ? 0.03 + bouche * 0.03 : 0} />;
			})}
		</ThreeCanvas>
	);
};

const COULEUR: Record<string, string> = {clemence: '#ffb35c', bastien: '#ffe14d', charlotte: '#ff8fa3', mamie: '#d9b3ff', citron: '#f6ff7a', narrateur: '#ffffff'};
const NOMS: {id: string; nom: string; role: string; d?: number}[] = [
	{id: 'charlotte1', nom: 'CHARLOTTE', role: 'la témoin'},
	{id: 'clemence1', nom: 'CLÉMENCE', role: 'la mariée'},
	{id: 'bastien1', nom: 'BASTIEN', role: 'le marié'},
	{id: 'mamie2', nom: 'MAMIE REINETTE', role: 'elle sait tout'},
	{id: 'citron2', nom: 'PÈRE CITRON', role: 'très suspect'},
];

const SousTitres: React.FC = () => {
	const frame = useCurrentFrame();
	const l = lines.find((x) => frame >= x.start && frame < x.start + x.frames + 5);
	if (!l || l.who === 'narrateur') return null;
	const words = l.say.replace(/ ([!?])/g, '\u00a0$1').split(' ');
	const poids = words.map((w) => w.length + 1.5 + (/[.,!?]$/.test(w) ? 4 : 0));
	const total = poids.reduce((a, b) => a + b, 0);
	const debuts = poids.map((_, i) => l.start + (poids.slice(0, i).reduce((a, b) => a + b, 0) / total) * l.frames);
	const groupes: number[][] = [[]];
	words.forEach((w, i) => {
		const g = groupes[groupes.length - 1];
		g.push(i);
		const len = g.reduce((a, k) => a + words[k].length, 0);
		if (i < words.length - 1 && (/[.!?]$/.test(w) || (/,$/.test(w) && len > 4) || len > 13 || g.length === 4)) groupes.push([]);
	});
	const actif = debuts.filter((d) => frame >= d).length - 1;
	const g = groupes.find((x) => x.includes(Math.max(0, actif)))!;
	const pop = interpolate(frame - debuts[g[0]], [0, 5], [0.82, 1], {...clamp, easing: Easing.out(Easing.back(2.2))});
	const fort = l.id === 'charlotte4' && words[actif]?.startsWith('Plantain');
	return (
		<div style={{position: 'absolute', left: 70, right: 70, top: 1290, height: 260, display: 'flex', alignItems: 'center', justifyContent: 'center'}}>
			<div style={{scale: pop, fontFamily: POLICE, fontSize: fort ? 170 : 88, lineHeight: 1.08, textAlign: 'center', textWrap: 'balance', color: '#fff', ...contour(fort ? 26 : 18), textShadow: '0 8px 0 rgba(26,11,18,.55)'}}>
				{g.map((i) => <span key={i} style={{color: i === actif ? COULEUR[l.who] : '#fff'}}>{words[i].toUpperCase()}{i === g[g.length - 1] ? '' : ' '}</span>)}
			</div>
		</div>
	);
};

const Etiquette: React.FC<{nom: string; role: string}> = ({nom, role}) => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const x = interpolate(frame, [0, 8, durationInFrames - 6, durationInFrames], [-700, 0, 0, -700], {...clamp, easing: Easing.out(Easing.cubic)});
	return (
		<div style={{position: 'absolute', left: 0, top: 300, translate: `${x}px 0px`, fontFamily: POLICE, background: '#d3213c', color: '#fff', padding: '18px 44px 20px 60px', borderRadius: '0 26px 26px 0', boxShadow: '0 10px 0 rgba(26,11,18,.35)'}}>
			<div style={{fontSize: 62, lineHeight: 1}}>{nom}</div>
			<div style={{fontSize: 40, color: '#ffe3a8', marginTop: 6}}>{role}</div>
		</div>
	);
};

const Titre: React.FC = () => {
	const frame = useCurrentFrame();
	const {durationInFrames} = useVideoConfig();
	const s = interpolate(frame, [0, 7, durationInFrames - 5, durationInFrames], [0.85, 1, 1, 0], {...clamp, easing: Easing.out(Easing.back(1.6))});
	return (
		<div style={{position: 'absolute', top: 190, left: 0, right: 0, textAlign: 'center', fontFamily: POLICE, scale: s}}>
			<div style={{fontSize: 148, lineHeight: 0.95, color: '#ffd24a', ...contour(26)}}>GROS PÉPINS</div>
			<div style={{display: 'inline-block', marginTop: 22, fontSize: 52, color: '#fff', background: '#d3213c', padding: '10px 34px 12px', borderRadius: 18}}>Épisode 1 : le mariage</div>
		</div>
	);
};

const Fin: React.FC = () => {
	const frame = useCurrentFrame();
	const a = interpolate(frame, [0, 12], [0, 1], clamp);
	const s = interpolate(frame, [6, 18], [1.5, 1], {...clamp, easing: Easing.out(Easing.cubic)});
	const q = interpolate(frame, [16, 26], [0, 1], {...clamp, easing: Easing.out(Easing.back(1.8))});
	const puce = 1 + Math.sin(frame / 5) * 0.03;
	return (
		<AbsoluteFill style={{background: `rgba(30,6,18,${0.62 * a})`, fontFamily: POLICE, textAlign: 'center', color: '#fff'}}>
			<div style={{position: 'absolute', top: 260, left: 0, right: 0, fontSize: 168, color: '#ffd24a', opacity: a, scale: s, ...contour(26)}}>À SUIVRE…</div>
			<div style={{position: 'absolute', top: 1050, left: 70, right: 70, scale: q, fontSize: 92, lineHeight: 1.08, textWrap: 'balance', ...contour(20)}}>Qui est le vrai père de Clémence ?</div>
			<div style={{position: 'absolute', top: 1330, left: 0, right: 0, scale: q * puce}}><span style={{background: '#d3213c', borderRadius: 24, fontSize: 56, padding: '20px 44px 24px'}}>Ta théorie en commentaire</span></div>
		</AbsoluteFill>
	);
};

export const Episode1: React.FC = () => {
	const frame = useCurrentFrame();
	const i = PLANS.filter((p) => frame >= p.at).length - 1;
	const plan = PLANS[i];
	const suite = PLANS[i + 1]?.at ?? timing.total;
	const flash = plan.choc ? interpolate(frame - plan.at, [0, 7], [0.55 * plan.choc, 0], clamp) : 0;
	const triste = frame >= debut('mamie3') - 4 && frame < debut('citron2') - 4;
	return (
		<AbsoluteFill style={{background: '#1a0b12'}}>
			<AbsoluteFill style={{filter: triste ? 'saturate(1.05) brightness(.9)' : 'saturate(1.35) contrast(1.05)'}}>
				<Plateau frame={frame} plan={plan} duree={suite - plan.at} qualite={0.8} />
			</AbsoluteFill>
			<AbsoluteFill style={{background: `radial-gradient(ellipse at 50% 42%, transparent 52%, rgba(40,8,24,${triste ? 0.62 : 0.4}) 100%)`}} />
			<AbsoluteFill style={{background: '#fff', opacity: flash}} />
			<Sequence name="Titre" durationInFrames={debut('charlotte1') - 7} layout="none"><Titre /></Sequence>
			{NOMS.map((n) => <Sequence key={n.id} name={`Nom : ${n.nom}`} from={debut(n.id) + 2} durationInFrames={Math.min(66, fin(n.id) - debut(n.id) + 6)} layout="none"><Etiquette nom={n.nom} role={n.role} /></Sequence>)}
			<SousTitres />
			<Sequence name="Fin" from={debut('fin') - 8} layout="none"><Fin /></Sequence>
			{lines.map((l) => <Sequence key={l.id} name={`Voix : ${l.id}`} from={l.start} durationInFrames={l.frames + 2} layout="none"><Audio src={staticFile(`voix/${l.id}.wav`)} /></Sequence>)}
			<Audio src={staticFile('musique.wav')} volume={0.8} />
		</AbsoluteFill>
	);
};
