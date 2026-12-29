import type {FruitName} from './fruits';
import type {Etat, Pose} from './Personnage';
import timing from './timing.json';

export type V3 = [number, number, number];
export type Line = (typeof timing.lines)[number];
export const lines = timing.lines;
const L = (id: string) => lines.find((l) => l.id === id)!;
export const debut = (id: string) => L(id).start;
export const fin = (id: string) => L(id).start + L(id).frames;

type Humeur = Partial<Pick<Etat, 'smile' | 'brow' | 'browUp' | 'lid' | 'look' | 'tears' | 'sweat'>> & {pose?: Pose; ouvert?: number};
export type Plan = {
	at: number;
	cam: [V3, V3];
	cible: [V3, V3];
	zoom?: 'lent' | 'choc';
	seuls?: FruitName[]; // personnages visibles (évite qu'un dos bouche la caméra)
	jeu: Partial<Record<FruitName, Humeur>>;
	choc?: number;
};

// Positions sur le plateau
export const PLACE: Record<FruitName, {p: V3; r: number}> = {
	citron: {p: [0, 0.34, -2.5], r: 0},
	clemence: {p: [-1.15, 0, 0], r: 0.22},
	bastien: {p: [1.05, 0, 0], r: -0.22},
	charlotte: {p: [0, 0, 4.6], r: Math.PI},
	mamie: {p: [-2.45, 0, 2.4], r: Math.PI - 0.55},
};

const gros = (x: number, y: number, d0: number, d1: number, dx = 0): Pick<Plan, 'cam' | 'cible'> => ({
	cam: [[x + dx - Math.sign(x) * d0 * 0.2, y + 0.1, d0 * 1.2], [x + dx * 0.6 - Math.sign(x) * d1 * 0.2, y + 0.05, d1 * 1.2]],
	cible: [[x, y - 0.45, 0], [x, y - 0.42, 0]],
});
const mamieVue = (d0: number, d1: number): Pick<Plan, 'cam' | 'cible'> => {
	const [x, , z] = PLACE.mamie.p;
	const a = PLACE.mamie.r;
	const at = (d: number): V3 => [x + Math.sin(a) * d, 1.65, z + Math.cos(a) * d];
	return {cam: [at(d0 * 1.22), at(d1 * 1.22)], cible: [[x, 1.2, z], [x, 1.25, z]]};
};
const charlotteVue = (d0: number, d1: number, dx = 0): Pick<Plan, 'cam' | 'cible'> => ({
	cam: [[dx, 1.9, 4.6 - d0], [dx * 0.6, 1.85, 4.6 - d1]],
	cible: [[0, 1.4, 4.6], [0, 1.45, 4.6]],
});
const CUT = 4;

export const PLANS: Plan[] = [
	{at: 0, cam: [[0.5, 2.7, 12.4], [0, 2.3, 10.4]], cible: [[0, 1.7, -0.6], [0, 1.5, -0.6]], seuls: ['clemence', 'bastien', 'citron'],
		jeu: {clemence: {smile: 1, pose: 'bouquet', look: [0.7, 0]}, bastien: {smile: 0.8, look: [-0.7, 0]}, citron: {smile: 0.5, pose: 'livre'}}},
	{at: debut('charlotte1') - 7, cam: [[0.8, 1.5, 2.6], [0.4, 1.6, 4.6]], cible: [[0, 1.7, 12], [0, 1.6, 10]], seuls: ['charlotte'], choc: 1,
		jeu: {charlotte: {brow: 0.8, smile: -0.2, pose: 'ciel'}}},
	{at: debut('clemence1') - CUT, ...gros(-1.1, 1.75, 6.1, 5.5, 0.5), seuls: ['clemence', 'bastien'],
		jeu: {clemence: {browUp: 1, brow: -0.6, smile: -0.4, pose: 'bouquet'}, bastien: {brow: -1, smile: -0.7, look: [-0.6, 0], browUp: 0.7}}},
	{at: debut('charlotte2') - CUT, ...charlotteVue(6, 5.2, 0.6), seuls: ['charlotte'],
		jeu: {charlotte: {brow: 0.7, smile: 0.4, lid: 0.35, pose: 'hanches'}}},
	{at: debut('bastien1') - CUT, ...gros(1.1, 2.15, 6.4, 5.8, -0.5), seuls: ['bastien', 'clemence'],
		jeu: {bastien: {brow: -1, smile: -0.6, browUp: 0.6, pose: 'stop', sweat: 1}, clemence: {brow: -0.4, look: [0.9, 0.1], smile: -0.4, pose: 'bouquet'}}},
	{at: debut('charlotte3') - CUT, ...charlotteVue(5.8, 4.7, -0.5), seuls: ['charlotte'],
		jeu: {charlotte: {brow: 0.8, smile: -0.2, lid: 0.15, pose: 'pointe'}}},
	{at: debut('clemence2') - CUT - 4, ...gros(-1.15, 1.75, 5.2, 4.3), seuls: ['clemence'], zoom: 'choc',
		jeu: {clemence: {browUp: 1, brow: -0.3, smile: -0.5, pose: 'repos'}}},
	{at: debut('charlotte4') - CUT, ...charlotteVue(4.9, 4.2), seuls: ['charlotte'],
		jeu: {charlotte: {brow: 1, smile: 0.1, pose: 'pointe'}}},
	{at: fin('charlotte4') + 2, cam: [[0.2, 2.3, 6.4], [0.3, 2.25, 4.6]], cible: [[1.1, 1.8, 0], [1.1, 1.95, 0]], seuls: ['bastien'], zoom: 'choc', choc: 1,
		jeu: {bastien: {browUp: 1, brow: -1, smile: -1, ouvert: 0.75, pose: 'joues'}}},
	{at: fin('charlotte4') + 13, cam: [[-0.1, 1.8, 6.4], [-0.2, 1.8, 4.7]], cible: [[-1.15, 1.3, 0], [-1.15, 1.3, 0]], seuls: ['clemence'], zoom: 'choc', choc: 1,
		jeu: {clemence: {browUp: 1, brow: -0.6, smile: -0.6, ouvert: 0.9, pose: 'joues'}}},
	{at: fin('charlotte4') + 24, cam: [[0, 2.1, 4.4], [0, 2.1, 2.5]], cible: [[0, 1.7, -2.5], [0, 1.8, -2.5]], seuls: ['citron'], zoom: 'choc', choc: 1,
		jeu: {citron: {browUp: 1, brow: -0.4, smile: -0.4, ouvert: 0.8, pose: 'ciel'}}},
	{at: debut('bastien2') - CUT - 4, ...gros(1.1, 2.15, 6.2, 5.3, -0.3), seuls: ['bastien', 'clemence'],
		jeu: {bastien: {brow: -1, smile: -0.5, browUp: 0.4, tears: 1, pose: 'coeur', look: [-0.6, -0.1]}, clemence: {brow: 0.8, smile: -0.8, look: [0.9, 0.1], lid: 0.3, pose: 'hanches'}}},
	{at: debut('clemence3') - CUT, ...gros(-1.0, 1.75, 5.7, 5.0, 0.3), seuls: ['clemence', 'bastien'],
		jeu: {clemence: {brow: 1, smile: -0.7, tears: 1, look: [0.7, 0.1], pose: 'ciel'}, bastien: {brow: -1, smile: -0.8, look: [-0.7, -0.5], lid: 0.3}}},
	{at: debut('mamie1') - CUT, ...mamieVue(5.4, 4.1), seuls: ['mamie'], zoom: 'choc', choc: 1,
		jeu: {mamie: {brow: 1, smile: -0.6, pose: 'ciel'}}},
	{at: debut('mamie2') - CUT, ...mamieVue(5.6, 4.9), seuls: ['mamie'],
		jeu: {mamie: {brow: -0.3, smile: -0.4, lid: 0.25, pose: 'stop'}}},
	{at: debut('clemence4') - CUT, ...gros(-1.1, 1.75, 5.8, 5.2, -0.4), seuls: ['clemence', 'bastien'],
		jeu: {clemence: {brow: -0.8, browUp: 0.8, smile: -0.5, tears: 0.6, look: [-0.5, 0], pose: 'coeur'}, bastien: {browUp: 0.8, brow: -0.4, look: [-0.8, 0], smile: -0.3}}},
	{at: debut('mamie3') - CUT, ...mamieVue(5.3, 4.2), seuls: ['mamie'],
		jeu: {mamie: {brow: -0.8, smile: -0.3, lid: 0.3, tears: 0.7, pose: 'coeur'}}},
	{at: debut('clemence5') - CUT - 6, ...gros(-1.15, 1.75, 5.0, 4.2), seuls: ['clemence'], zoom: 'choc',
		jeu: {clemence: {brow: -1, browUp: 1, smile: -0.9, tears: 1, pose: 'joues'}}},
	{at: debut('mamie4') - CUT, ...mamieVue(4.6, 3.7), seuls: ['mamie'],
		jeu: {mamie: {brow: 0.4, smile: -0.4, lid: 0.35, pose: 'pointe'}}},
	{at: fin('mamie4') + 6, cam: [[0, 2.6, -1.6], [0, 2.2, -0.2]], cible: [[0, 1.0, 8], [0, 1.1, 8]], seuls: ['charlotte'], choc: 0.5,
		jeu: {charlotte: {browUp: 1, smile: -0.3, pose: 'joues', look: [0.8, 0]}}},
	{at: fin('mamie4') + 36, ...gros(1.1, 2.15, 4.9, 4.4), seuls: ['bastien'],
		jeu: {bastien: {browUp: 0.8, brow: -0.5, smile: -0.3, look: [-1, 0.1]}}},
	{at: fin('mamie4') + 62, cam: [[0, 2.15, 3.4], [0, 2.1, 1.7]], cible: [[0, 1.7, -2.5], [0, 1.82, -2.5]], seuls: ['citron'],
		jeu: {citron: {browUp: 0.8, brow: -1, smile: -0.7, sweat: 1, look: [1, 0.2], pose: 'livre'}}},
	{at: debut('citron2') - CUT, cam: [[0.3, 2.1, 3.0], [0.2, 2.1, 2.6]], cible: [[0, 1.65, -2.5], [0, 1.65, -2.5]], seuls: ['citron'],
		jeu: {citron: {browUp: 0.5, brow: -1, smile: 0.7, sweat: 1, look: [-0.8, 0.1], pose: 'stop'}}},
	{at: debut('clemence6') - CUT, ...gros(-1.15, 1.75, 5.2, 3.8), seuls: ['clemence'], zoom: 'choc', choc: 1,
		jeu: {clemence: {browUp: 1, brow: -0.9, smile: -0.4, ouvert: 0.35, tears: 1, pose: 'joues'}}},
	{at: fin('clemence6') + 14, cam: [[0, 2.1, 3.2], [0, 2.1, 2.1]], cible: [[0, 1.7, -2.5], [0, 1.85, -2.5]], seuls: ['citron'], zoom: 'choc', choc: 1,
		jeu: {citron: {browUp: 1, brow: -1, smile: -1, ouvert: 0.8, sweat: 1, pose: 'joues'}}},
];
