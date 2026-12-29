import * as THREE from 'three';

export type FruitName = 'clemence' | 'bastien' | 'charlotte' | 'mamie' | 'citron';

// Chaque corps est un profil : rayon r(y) et décalage latéral cx(y).
// Le visage est projeté sur ce même profil, il épouse donc toujours le fruit.
export type Fruit = {
	h: number;
	r: (t: number) => number;
	cx: (t: number) => number;
	depth: number;
	color: (t: number, a: number) => THREE.Color;
	skin: string;
	eyeY: number;
	eyeGap: number;
	eyeSize: number;
	iris: string;
	mouthY: number;
	mouthW: number;
	brow: string;
	bump: number;
	lashes: boolean;
	armY: number;
};

const c = (hex: string) => new THREE.Color(hex);
const mix = (a: string, b: string, t: number) =>
	c(a).lerp(c(b), Math.min(1, Math.max(0, t)));
const noise = (x: number, y: number) =>
	Math.sin(x * 12.9 + y * 4.1) * Math.sin(y * 17.3 - x * 3.7);

export const FRUITS: Record<FruitName, Fruit> = {
	clemence: {
		h: 1.72,
		r: (t) => 0.98 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1), 2.25)), 0.5),
		cx: () => 0,
		depth: 1,
		color: (t) => mix('#ff6a00', '#ff9a1f', t),
		skin: '#ff8412',
		eyeY: 0.62, eyeGap: 0.3, eyeSize: 0.25, iris: '#2f8f4e',
		mouthY: 0.37, mouthW: 0.26, brow: '#8a3200', bump: 0.012, lashes: true, armY: 0.42,
	},
	bastien: {
		h: 2.75,
		r: (t) => 0.56 * Math.pow(Math.sin(Math.PI * (0.06 + 0.9 * t)), 0.55) * (t > 0.88 ? 1 - (t - 0.88) * 5.4 : 1),
		cx: (t) => 0.34 * (1 - 4 * (t - 0.5) * (t - 0.5)) - 0.2,
		depth: 0.95,
		color: (t) => (t > 0.86 ? mix('#f6cf2d', '#7fa336', (t - 0.86) * 9) : mix('#8fae3a', '#ffd52e', t * 7)),
		skin: '#fbd233',
		eyeY: 0.68, eyeGap: 0.235, eyeSize: 0.2, iris: '#7a4a1e',
		mouthY: 0.5, mouthW: 0.2, brow: '#5a3b10', bump: 0, lashes: false, armY: 0.38,
	},
	charlotte: {
		h: 1.95,
		r: (t) => 0.93 * Math.pow(t, 0.52) * Math.pow(Math.max(0, 1 - Math.pow(t, 7)), 0.5),
		cx: () => 0,
		depth: 0.95,
		color: (t) => mix('#d90f2c', '#ff3048', t),
		skin: '#ea1f39',
		eyeY: 0.68, eyeGap: 0.29, eyeSize: 0.235, iris: '#5b2ea6',
		mouthY: 0.44, mouthW: 0.24, brow: '#5c0713', bump: 0, lashes: true, armY: 0.42,
	},
	mamie: {
		h: 1.65,
		r: (t) => 1.0 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1.04) / 1.04, 2.5)), 0.5) * (0.86 + 0.18 * t),
		cx: () => 0,
		depth: 1,
		color: (t, a) => mix('#d99a2b', '#b3352a', 0.45 + 0.4 * Math.sin(a * 2 + 0.6) + 0.18 * noise(Math.sin(a) * 1.3, t * 2 + Math.cos(a))),
		skin: '#c56a2b',
		eyeY: 0.6, eyeGap: 0.3, eyeSize: 0.21, iris: '#4a78a8',
		mouthY: 0.33, mouthW: 0.23, brow: '#e9e4dc', bump: 0.004, lashes: false, armY: 0.4,
	},
	citron: {
		h: 2.05,
		r: (t) => 0.86 * Math.pow(Math.max(0, 1 - Math.pow(Math.abs(2 * t - 1) / 1.0, 2.1)), 0.62) + 0.1 * Math.sqrt(Math.max(0, 1 - Math.pow(2 * t - 1, 8))),
		cx: () => 0,
		depth: 0.97,
		color: (t) => mix('#f4d50c', '#fff04a', t),
		skin: '#f7e02a',
		eyeY: 0.6, eyeGap: 0.27, eyeSize: 0.2, iris: '#3d3d3d',
		mouthY: 0.37, mouthW: 0.22, brow: '#8c7300', bump: 0.012, lashes: false, armY: 0.42,
	},
};

export const surfaceZ = (f: Fruit, x: number, y: number) => {
	const t = Math.min(0.995, Math.max(0.005, y / f.h));
	const r = f.r(t);
	const dx = x - f.cx(t);
	return Math.sqrt(Math.max(0.0004, r * r - dx * dx)) * f.depth;
};

export const bodyGeometry = (f: Fruit) => {
	const rings = 72;
	const segs = 72;
	const pos: number[] = [];
	const col: number[] = [];
	const idx: number[] = [];
	for (let i = 0; i <= rings; i++) {
		// plus d'anneaux près des pôles
		const t = (1 - Math.cos((Math.PI * i) / rings)) / 2;
		const r = Math.max(0.0001, f.r(Math.min(0.9999, Math.max(0.0001, t))));
		for (let j = 0; j <= segs; j++) {
			const a = -Math.PI + (j / segs) * Math.PI * 2;
			pos.push(f.cx(t) + Math.sin(a) * r, t * f.h, Math.cos(a) * r * f.depth);
			const k = f.color(t, a);
			col.push(k.r, k.g, k.b);
		}
	}
	const w = segs + 1;
	for (let i = 0; i < rings; i++) {
		for (let j = 0; j < segs; j++) {
			const p = i * w + j;
			idx.push(p, p + 1, p + w, p + 1, p + w + 1, p + w);
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
	const uv: number[] = [];
	for (let i = 0; i <= rings; i++) for (let j = 0; j <= segs; j++) uv.push(j / segs, i / rings);
	g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
	g.setIndex(idx);
	g.computeVertexNormals();
	return g;
};

// Texture de pores pour les agrumes.
export const poreTexture = (() => {
	let tex: THREE.CanvasTexture | null = null;
	return () => {
		if (tex) return tex;
		const s = 512;
		const cv = document.createElement('canvas');
		cv.width = s;
		cv.height = s;
		const g = cv.getContext('2d')!;
		g.fillStyle = '#fff';
		g.fillRect(0, 0, s, s);
		let seed = 7;
		const rnd = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
		for (let i = 0; i < 1500; i++) {
			const x = rnd() * s;
			const y = rnd() * s;
			const r = 2 + rnd() * 3;
			const gr = g.createRadialGradient(x, y, 0, x, y, r);
			gr.addColorStop(0, 'rgba(0,0,0,.75)');
			gr.addColorStop(1, 'rgba(0,0,0,0)');
			g.fillStyle = gr;
			g.fillRect(x - r, y - r, 2 * r, 2 * r);
		}
		tex = new THREE.CanvasTexture(cv);
		tex.wrapS = THREE.RepeatWrapping;
		tex.wrapT = THREE.RepeatWrapping;
		tex.repeat.set(3, 2);
		return tex;
	};
})();
