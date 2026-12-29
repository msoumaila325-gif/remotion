import {useMemo} from 'react';
import * as THREE from 'three';
import {bodyGeometry, FRUITS, FruitName, poreTexture, surfaceZ, type Fruit} from './fruits';

export type Pose = 'repos' | 'bouquet' | 'hanches' | 'pointe' | 'coeur' | 'joues' | 'ciel' | 'livre' | 'stop';
export type Etat = {
	mouth: number; // ouverture 0..1
	smile: number; // -1 triste, 1 sourire
	brow: number; // -1 inquiet, 1 en colère
	browUp: number; // 0..1 surprise
	lid: number; // 0 grand ouvert, 1 fermé
	look: [number, number];
	pose: Pose;
	tears: number;
	sweat: number;
	t: number; // secondes
};

const LEG = 0.55;
const V = (x: number, y: number, z: number) => new THREE.Vector3(x, y, z);

const Mouth: React.FC<{f: Fruit; e: Etat; lips: string | null}> = ({f, e, lips}) => {
	const open = Math.round(e.mouth * 20) / 20;
	const smile = Math.round(e.smile * 20) / 20;
	const {inner, rim} = useMemo(() => {
		const w = f.mouthW * (1 - 0.22 * open);
		const h = f.mouthW * 1.35 * open;
		const y0 = f.mouthY * f.h;
		const cx = f.cx(f.mouthY);
		const nx = 64;
		const ny = 44;
		const up = (s: number) => smile * w * 0.42 * (s * s - 0.4) + h * 0.22 * Math.sqrt(1 - s * s) + 0.006;
		const lo = (s: number) => smile * w * 0.42 * (s * s - 0.4) - h * 0.78 * Math.sqrt(1 - s * s) - 0.006;
		const pos: number[] = [];
		const col: number[] = [];
		const idx: number[] = [];
		const dark = new THREE.Color('#4a0a14');
		const teeth = new THREE.Color('#ffffff');
		const tongue = new THREE.Color('#ff6f86');
		for (let j = 0; j <= ny; j++) {
			for (let i = 0; i <= nx; i++) {
				const s = -1 + (2 * i) / nx;
				const y = up(s) + ((lo(s) - up(s)) * j) / ny;
				const x = cx + s * w;
				pos.push(x, y0 + y, surfaceZ(f, x, y0 + y) + 0.012);
				const k = up(s) - y < f.mouthW * 0.28 && open > 0.15 && Math.abs(s) < 0.86
					? teeth
					: Math.hypot(s * w, y - (lo(0) + h * 0.05)) < h * 0.42 ? tongue : dark;
				col.push(k.r, k.g, k.b);
			}
		}
		for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) {
			const p = j * (nx + 1) + i;
			idx.push(p, p + nx + 1, p + 1, p + 1, p + nx + 1, p + nx + 2);
		}
		const g = new THREE.BufferGeometry();
		g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
		g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
		g.setIndex(idx);
		g.computeVertexNormals();
		const pts: THREE.Vector3[] = [];
		for (let i = 0; i < 40; i++) {
			const a = (i / 40) * Math.PI * 2;
			const s = Math.cos(a) * 0.999;
			const y = y0 + (Math.sin(a) >= 0 ? up(s) : lo(s));
			const x = cx + s * w;
			pts.push(V(x, y, surfaceZ(f, x, y) + 0.012));
		}
		const curve = new THREE.CatmullRomCurve3(pts, true);
		return {inner: g, rim: new THREE.TubeGeometry(curve, 60, lips ? 0.034 : 0.019, 8, true)};
	}, [f, open, smile, lips]);
	return (
		<>
			<mesh geometry={inner}><meshStandardMaterial vertexColors roughness={0.5} side={THREE.DoubleSide} /></mesh>
			<mesh geometry={rim}><meshStandardMaterial color={lips ?? f.brow} roughness={0.35} /></mesh>
		</>
	);
};

const Eye: React.FC<{f: Fruit; e: Etat; side: 1 | -1; lidColor: string}> = ({f, e, side, lidColor}) => {
	const y = f.eyeY * f.h;
	const x = f.cx(f.eyeY) + side * f.eyeGap;
	const s = f.eyeSize;
	const z = surfaceZ(f, x, y) - s * 0.42;
	const lid = THREE.MathUtils.lerp(-0.75, 1.05, e.lid);
	const browY = Math.min(f.h * 0.97, y + s * (1.42 + 0.4 * e.browUp));
	return (
		<>
			<group position={[x, y, z]} rotation={[0, side * 0.12, 0]}>
				<mesh><sphereGeometry args={[s, 40, 32]} /><meshPhysicalMaterial color="#ffffff" roughness={0.12} clearcoat={1} /></mesh>
				<group rotation={[-e.look[1] * 0.5, e.look[0] * 0.55 - side * 0.05, 0]}>
					<group rotation={[Math.PI / 2, 0, 0]}>
						<mesh><sphereGeometry args={[s * 1.012, 40, 16, 0, Math.PI * 2, 0, 0.62]} /><meshStandardMaterial color="#1d1210" roughness={0.2} /></mesh>
						<mesh><sphereGeometry args={[s * 1.02, 40, 16, 0, Math.PI * 2, 0, 0.55]} /><meshStandardMaterial color={f.iris} roughness={0.15} emissive={f.iris} emissiveIntensity={0.25} /></mesh>
						<mesh><sphereGeometry args={[s * 1.03, 32, 12, 0, Math.PI * 2, 0, 0.32]} /><meshStandardMaterial color="#050505" roughness={0.08} /></mesh>
					</group>
					<mesh position={[s * 0.24, s * 0.3, s * 0.97]}><sphereGeometry args={[s * 0.13, 16, 12]} /><meshBasicMaterial color="#fff" /></mesh>
					<mesh position={[-s * 0.2, -s * 0.2, s * 1.0]}><sphereGeometry args={[s * 0.06, 12, 8]} /><meshBasicMaterial color="#fff" /></mesh>
				</group>
				<group rotation={[lid - e.browUp * 0.4 * (1 - e.lid), 0, side * e.brow * 0.16]}>
					<mesh castShadow><sphereGeometry args={[s * 1.07, 40, 20, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={lidColor} roughness={0.45} side={THREE.DoubleSide} /></mesh>
					<mesh rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[s * 1.08, f.lashes ? 0.024 : 0.012, 8, 40, Math.PI]} /><meshStandardMaterial color="#20100c" /></mesh>
					{f.lashes ? [0.35, 0.65, 0.95].map((a) => (
						<mesh key={a} position={[side * Math.cos(a) * s * 1.18, 0.02, Math.sin(a) * s * 1.18]} rotation={[0.9 * Math.sin(a), 0, -side * 1.1]}>
							<coneGeometry args={[0.018, 0.13, 6]} /><meshStandardMaterial color="#20100c" />
						</mesh>
					)) : null}
				</group>
				<mesh rotation={[Math.PI + 0.7 - e.lid * 0.45, 0, 0]}><sphereGeometry args={[s * 1.05, 40, 16, 0, Math.PI * 2, 0, Math.PI / 2]} /><meshStandardMaterial color={f.skin} roughness={0.45} side={THREE.DoubleSide} /></mesh>
			</group>
			<mesh position={[x + side * 0.02, browY, surfaceZ(f, x, browY) + 0.05]} rotation={[-0.25, side * 0.25, Math.PI / 2 + side * e.brow * 0.42]} castShadow>
				<capsuleGeometry args={[f.lashes ? 0.03 : 0.045, s * 1.25, 6, 14]} /><meshStandardMaterial color={f.brow} roughness={0.8} />
			</mesh>
			{e.tears > 0 ? [0, 0.5].map((o) => {
				const p = (e.t * 0.7 + o + (side > 0 ? 0.2 : 0)) % 1;
				const ty = y - s - p * 0.75;
				const tx = x + side * 0.05;
				return <mesh key={o} position={[tx, ty, surfaceZ(f, tx, ty) + 0.02]} scale={[1, 1.5, 0.7]}><sphereGeometry args={[0.052 * e.tears * Math.min(1, p * 6), 16, 12]} /><meshPhysicalMaterial color="#9fdcff" roughness={0.05} clearcoat={1} emissive="#58b8ff" emissiveIntensity={0.35} /></mesh>;
			}) : null}
		</>
	);
};

const Arm: React.FC<{f: Fruit; e: Etat; side: 1 | -1; color: string}> = ({f, e, side, color}) => {
	const cx = f.cx(f.armY);
	const r = f.r(f.armY);
	const sh = V(cx + side * r * 0.93, f.armY * f.h, 0.05);
	const wob = Math.sin(e.t * 5 + side) * 0.035 * (0.4 + e.mouth);
	const front = r * f.depth + 0.22;
	const T: Record<Pose, THREE.Vector3> = {
		repos: V(cx + side * (r + 0.32), sh.y - 0.62 + wob, 0.25),
		bouquet: V(cx + side * 0.13, f.h * 0.03 + wob * 0.4, front + 0.02),
		livre: V(cx + side * 0.27, f.h * 0.16 + wob * 0.4, front + 0.08),
		hanches: V(cx + side * (r + 0.02), sh.y - 0.45, 0.42),
		pointe: side < 0 ? V(cx - r - 0.12, sh.y - 0.02 + wob * 2, 1.35) : V(cx + r + 0.02, sh.y - 0.45, 0.42),
		coeur: side < 0 ? V(cx - 0.14, f.h * 0.1 + wob, front) : V(cx + r + 0.4, sh.y - 0.2 + wob * 2, 0.75),
		joues: V(cx + side * (r * 0.86), f.h * (f.mouthY + 0.05), f.r(f.mouthY) * 0.72),
		ciel: V(cx + side * (r + 0.5), sh.y + 0.72 + wob * 2.5, 0.45),
		stop: V(cx + side * (r + 0.05), sh.y + 0.12 + wob * 2, 1.15),
	};
	const hand = T[e.pose];
	const mid = sh.clone().lerp(hand, 0.5).add(V(side * 0.3, e.pose === 'ciel' ? -0.12 : -0.14, 0.05));
	const key = [hand.x, hand.y, hand.z].map((n) => n.toFixed(3)).join();
	const geo = useMemo(() => new THREE.TubeGeometry(new THREE.QuadraticBezierCurve3(sh, mid, hand), 20, 0.072, 12), [key, f]); // eslint-disable-line
	const pointing = e.pose === 'pointe' && side < 0;
	return (
		<>
			<mesh geometry={geo} castShadow><meshStandardMaterial color={color} roughness={0.5} /></mesh>
			<mesh position={sh}><sphereGeometry args={[0.072, 16, 12]} /><meshStandardMaterial color={color} roughness={0.5} /></mesh>
			<group position={hand}>
				<mesh castShadow scale={[1, 1.1, 0.9]}><sphereGeometry args={[0.135, 24, 18]} /><meshStandardMaterial color="#fff" roughness={0.6} /></mesh>
				{pointing
					? <mesh position={[0, 0.01, 0.2]} rotation={[Math.PI / 2, 0, 0]} castShadow><capsuleGeometry args={[0.045, 0.2, 6, 12]} /><meshStandardMaterial color="#fff" roughness={0.6} /></mesh>
					: [-0.07, 0, 0.07].map((dx) => <mesh key={dx} position={[dx, 0.13, 0]} rotation={[0, 0, -dx * 3]}><capsuleGeometry args={[0.04, 0.07, 6, 10]} /><meshStandardMaterial color="#fff" roughness={0.6} /></mesh>)}
				<mesh position={[-side * 0.12, 0.03, 0.03]} rotation={[0, 0, side * 0.9]}><capsuleGeometry args={[0.038, 0.06, 6, 10]} /><meshStandardMaterial color="#fff" roughness={0.6} /></mesh>
			</group>
		</>
	);
};

// Coque qui suit le corps (costume, châle, cheveux).
const shell = (f: Fruit, t0: number, t1: number, k: number, color: (t: number, a: number) => string, bord: ((t: number) => number) | null) => {
	const rings = 40;
	const segs = 144;
	const pos: number[] = [];
	const col: number[] = [];
	const idx: number[] = [];
	const c = new THREE.Color();
	for (let i = 0; i <= rings; i++) {
		const t = Math.min(0.998, Math.max(0.002, t0 + ((t1 - t0) * i) / rings));
		const r = f.r(t) * k + 0.015;
		for (let j = 0; j <= segs; j++) {
			const e = bord ? bord(t) : 0;
			const a = bord ? e + (j / segs) * (Math.PI * 2 - 2 * e) : -Math.PI + (j / segs) * Math.PI * 2;
			pos.push(f.cx(t) + Math.sin(a) * r, t * f.h, Math.cos(a) * r * f.depth);
			c.set(color(t, a));
			col.push(c.r, c.g, c.b);
			if (i < rings && j < segs) {
				const p = i * (segs + 1) + j;
				idx.push(p, p + 1, p + segs + 1, p + 1, p + segs + 2, p + segs + 1);
			}
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
	g.setIndex(idx);
	g.computeVertexNormals();
	return g;
};

// Jupe à volants.
const skirt = (f: Fruit, top: number, bottomY: number, flare: number) => {
	const rings = 16;
	const segs = 160;
	const pos: number[] = [];
	const idx: number[] = [];
	const r0 = f.r(top) * 1.03;
	for (let i = 0; i <= rings; i++) {
		const p = i / rings;
		for (let j = 0; j <= segs; j++) {
			const a = (j / segs) * Math.PI * 2;
			const r = r0 + flare * Math.pow(p, 0.8) + Math.sin(a * 16) * 0.055 * p;
			pos.push(Math.sin(a) * r, THREE.MathUtils.lerp(top * f.h, bottomY, p), Math.cos(a) * r);
			if (i < rings && j < segs) {
				const q = i * (segs + 1) + j;
				idx.push(q, q + segs + 1, q + 1, q + 1, q + segs + 1, q + segs + 2);
			}
		}
	}
	const g = new THREE.BufferGeometry();
	g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
	g.setIndex(idx);
	g.computeVertexNormals();
	return g;
};

const Leaf: React.FC<{color: string; len: number; w?: number}> = ({color, len, w = 0.35}) => (
	<mesh position={[0, len / 2, 0]} scale={[w, 1, 0.12]} castShadow><sphereGeometry args={[len / 2, 20, 16]} /><meshStandardMaterial color={color} roughness={0.55} /></mesh>
);

const Flower: React.FC<{p: [number, number, number]; s: number; color: string}> = ({p, s, color}) => (
	<group position={p} scale={s}>
		{[0, 1, 2, 3, 4].map((i) => <mesh key={i} position={[Math.cos(i * 1.257) * 0.7, Math.sin(i * 1.257) * 0.7, 0]} scale={[1, 1, 0.55]}><sphereGeometry args={[0.55, 12, 10]} /><meshStandardMaterial color={color} roughness={0.7} /></mesh>)}
		<mesh position={[0, 0, 0.25]}><sphereGeometry args={[0.36, 12, 10]} /><meshStandardMaterial color="#ffd24a" /></mesh>
	</group>
);

const Glasses: React.FC<{f: Fruit; color: string}> = ({f, color}) => {
	const y = f.eyeY * f.h;
	const z = surfaceZ(f, f.eyeGap, y) + f.eyeSize * 0.62;
	return (
		<group position={[0, y, z]}>
			{[-1, 1].map((s) => <mesh key={s} position={[s * f.eyeGap, 0, 0]}><torusGeometry args={[f.eyeSize * 1.24, 0.024, 12, 40]} /><meshStandardMaterial color={color} metalness={0.7} roughness={0.25} /></mesh>)}
		</group>
	);
};

const Costume: React.FC<{name: FruitName; f: Fruit; e: Etat}> = ({name, f, e}) => {
	const g = useMemo(() => {
		if (name === 'clemence') return {a: skirt(f, 0.14, -0.4, 0.62), b: skirt(f, 0.17, -0.14, 0.5)};
		if (name === 'charlotte') return {a: skirt(f, 0.2, -0.3, 0.4), b: skirt(f, 0.23, -0.05, 0.28)};
		if (name === 'bastien') return {a: shell(f, 0, 0.36, 1.075, () => '#1c2340', (t) => 0.12 + t * 1.5), b: shell(f, 0, 0.36, 1.04, () => '#ffffff', null)};
		if (name === 'citron') return {a: shell(f, 0, 0.27, 1.04, () => '#22202a', null), b: null};
		return {a: shell(f, 0, 0.17, 1.05, (t, a) => (Math.sin(a * 24) * Math.sin(t * 160) > 0 ? '#7a4aa8' : '#8f5cc0'), null), b: shell(f, 0.8, 0.998, 1.05, () => '#e8e6ea', null)};
	}, [name, f]);
	const seeds = useMemo(() => {
		if (name !== 'charlotte') return [];
		const out: {p: [number, number, number]; a: number}[] = [];
		for (let i = 0; i < 9; i++) {
			const t = 0.22 + i * 0.083;
			const r = f.r(t);
			const n = Math.max(8, Math.round(r * 17));
			for (let j = 0; j < n; j++) {
				const a = ((j + (i % 2) / 2) / n) * Math.PI * 2;
				const x = Math.sin(a) * r;
				const face = Math.cos(a) > 0 && Math.abs(x) < 0.55 && t > 0.34 && t < 0.84;
				if (!face) out.push({p: [x, t * f.h, Math.cos(a) * r * f.depth], a});
			}
		}
		return out;
	}, [name, f]);
	const cloth = (color: string) => <meshStandardMaterial color={color} roughness={0.75} side={THREE.DoubleSide} />;
	if (name === 'clemence') return (
		<>
			<mesh geometry={g.a} castShadow receiveShadow>{cloth('#fff6f2')}</mesh>
			<mesh geometry={g.b!} castShadow receiveShadow>{cloth('#ffffff')}</mesh>
			<mesh position={[0, 0.72, -0.1]} rotation={[-0.35, 0, 0]} renderOrder={2}><sphereGeometry args={[1.17, 64, 32, Math.PI, Math.PI, 0, Math.PI * 0.72]} /><meshStandardMaterial color="#ffffff" transparent opacity={0.45} side={THREE.DoubleSide} depthWrite={false} roughness={0.9} /></mesh>
			{[-3, -2, -1, 0, 1, 2, 3].map((i) => { const a = i * 0.36; return <group key={i} rotation={[0, a, 0]}><Flower p={[0, 1.6 + 0.02 * Math.abs(i), 0.52]} s={0.085} color={i % 2 ? '#ffd3e2' : '#ffffff'} /></group>; })}
			<group position={[0, 1.68, 0]}><mesh position={[0, 0.06, 0]}><cylinderGeometry args={[0.035, 0.05, 0.16, 10]} /><meshStandardMaterial color="#5b7a2a" /></mesh><group rotation={[0.2, 0, -1.0]}><Leaf color="#4fa03a" len={0.6} /></group><group rotation={[0.2, 0, 0.9]}><Leaf color="#5fb545" len={0.45} /></group></group>
			{e.pose === 'bouquet' ? <group position={[0, f.h * 0.08, f.r(0.2) + 0.42]}>{[[0, 0.16], [-0.16, 0.06], [0.16, 0.06], [-0.08, 0.27], [0.1, 0.28], [0, 0.02]].map(([x, y], i) => <Flower key={i} p={[x, y, 0.05 + 0.03 * (i % 3)]} s={0.11} color={['#ff7aa8', '#ffffff', '#ffc1d8'][i % 3]} />)}<mesh position={[0, -0.12, 0]}><coneGeometry args={[0.09, 0.32, 14]} /><meshStandardMaterial color="#4fa03a" /></mesh></group> : null}
		</>
	);
	if (name === 'bastien') return (
		<>
			<mesh geometry={g.a} castShadow><meshStandardMaterial vertexColors roughness={0.6} side={THREE.DoubleSide} /></mesh>
			<mesh geometry={g.b!}><meshStandardMaterial vertexColors roughness={0.6} /></mesh>
			<group position={[f.cx(0.355), 0.355 * f.h, surfaceZ(f, f.cx(0.355), 0.355 * f.h) + 0.07]}>
				{[-1, 1].map((s) => <mesh key={s} position={[s * 0.12, 0, 0]} rotation={[0, 0, s * Math.PI / 2]} scale={[1, 1, 0.5]}><coneGeometry args={[0.1, 0.2, 20]} /><meshStandardMaterial color="#d3213c" roughness={0.4} /></mesh>)}
				<mesh><sphereGeometry args={[0.05, 14, 10]} /><meshStandardMaterial color="#a81429" /></mesh>
			</group>
			<Flower p={[f.cx(0.24) + 0.36, 0.24 * f.h, surfaceZ(f, f.cx(0.24) + 0.36, 0.24 * f.h) + 0.06]} s={0.06} color="#fff" />
			<mesh position={[f.cx(1) + 0.0, f.h + 0.05, 0]} rotation={[0, 0, 0.35]}><cylinderGeometry args={[0.075, 0.1, 0.28, 12]} /><meshStandardMaterial color="#5e5a26" roughness={0.9} /></mesh>
		</>
	);
	if (name === 'charlotte') return (
		<>
			<mesh geometry={g.a} castShadow>{cloth('#a98be0')}</mesh>
			<mesh geometry={g.b!} castShadow>{cloth('#c3a8f2')}</mesh>
			{seeds.map((s, i) => <mesh key={i} position={s.p} rotation={[0, s.a, 0]} scale={[0.55, 1, 0.4]}><sphereGeometry args={[0.042, 8, 6]} /><meshStandardMaterial color="#ffe07a" roughness={0.5} /></mesh>)}
			<group position={[0, f.h + 0.01, 0]}>{[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <group key={i} rotation={[0, i * 0.785 + 0.39, 0]}><group rotation={[1.5 + 0.12 * (i % 2), 0, 0]}><Leaf color={i % 2 ? '#3f9a3a' : '#54b34a'} len={0.72} w={0.42} /></group></group>)}<mesh position={[0, 0.1, 0]}><cylinderGeometry args={[0.04, 0.07, 0.28, 10]} /><meshStandardMaterial color="#3f8a35" /></mesh></group>
			{[-1, 1].map((s) => <mesh key={s} position={[s * 0.74, 0.98, 0.12]}><torusGeometry args={[0.11, 0.022, 10, 28]} /><meshStandardMaterial color="#ffcf4d" metalness={0.8} roughness={0.2} /></mesh>)}
		</>
	);
	if (name === 'citron') return (
		<>
			<mesh geometry={g.a} castShadow><meshStandardMaterial vertexColors roughness={0.8} /></mesh>
			{[-1, 1].map((s) => <mesh key={s} position={[s * 0.1, 0.24 * f.h, surfaceZ(f, 0.1, 0.24 * f.h) + 0.06]} rotation={[-0.3, 0, s * 0.18]}><boxGeometry args={[0.16, 0.28, 0.03]} /><meshStandardMaterial color="#fff" /></mesh>)}
			<Glasses f={f} color="#30303a" />
			{[-1, 1].map((s) => <mesh key={s} position={[s * 0.13, f.mouthY * f.h + 0.17, surfaceZ(f, 0.13, f.mouthY * f.h + 0.17) + 0.04]} rotation={[0, s * 0.2, s * 1.25]} castShadow><capsuleGeometry args={[0.052, 0.17, 8, 14]} /><meshStandardMaterial color="#f7f3e8" roughness={0.9} /></mesh>)}
			<group position={[0, f.h - 0.03, 0]}><mesh position={[0, 0.07, 0]}><cylinderGeometry args={[0.05, 0.08, 0.18, 10]} /><meshStandardMaterial color="#6e7a2a" /></mesh><group rotation={[0, 0, -1.1]}><Leaf color="#4c9a3c" len={0.55} /></group></group>
			{e.pose === 'livre' ? <group position={[0, f.h * 0.16, f.r(0.18) + 0.36]} rotation={[-0.9, 0, 0]}>{[-1, 1].map((s) => <mesh key={s} position={[s * 0.19, 0, 0]} rotation={[0, -s * 0.22, 0]} castShadow><boxGeometry args={[0.38, 0.5, 0.05]} /><meshStandardMaterial color="#7a1f2b" /></mesh>)}</group> : null}
			{e.sweat > 0 ? [0, 1, 2, 3, 4].map((i) => { const p = (e.t * 0.55 + i * 0.23) % 1; const x = [-0.6, 0.58, -0.66, 0.66, 0.62][i]; const y = f.h * 0.86 - p * 0.9; return <mesh key={i} position={[x, y, surfaceZ(f, x, y) + 0.03]} scale={[1, 1.5, 0.7]}><sphereGeometry args={[0.055 * e.sweat * Math.min(1, p * 5), 14, 10]} /><meshPhysicalMaterial color="#bfe9ff" roughness={0.05} clearcoat={1} emissive="#6cc4ff" emissiveIntensity={0.3} /></mesh>; }) : null}
		</>
	);
	return (
		<>
			<mesh geometry={g.a} castShadow><meshStandardMaterial vertexColors roughness={0.95} /></mesh>
			<mesh geometry={g.b!} castShadow><meshStandardMaterial vertexColors roughness={0.9} /></mesh>
			<mesh position={[0, f.h + 0.17, -0.05]} castShadow><sphereGeometry args={[0.33, 28, 22]} /><meshStandardMaterial color="#e3e0e6" roughness={0.9} /></mesh>
			<mesh position={[0, f.h + 0.02, -0.05]} rotation={[Math.PI / 2, 0, 0]}><torusGeometry args={[0.27, 0.06, 10, 28]} /><meshStandardMaterial color="#8f5cc0" /></mesh>
			<mesh position={[0, f.h + 0.52, -0.05]} rotation={[0, 0, 0.25]}><cylinderGeometry args={[0.03, 0.045, 0.22, 10]} /><meshStandardMaterial color="#5a3b1c" /></mesh>
			<Glasses f={f} color="#d8a93a" />
			{Array.from({length: 13}, (_, i) => { const a = (i - 6) * 0.2; const y = 0.185 * f.h - Math.cos(a) * 0.06; const r = f.r(0.16) * 1.1; return <mesh key={i} position={[Math.sin(a) * r, y, Math.cos(a) * r]}><sphereGeometry args={[0.062, 14, 10]} /><meshPhysicalMaterial color="#fffaf0" roughness={0.15} clearcoat={1} /></mesh>; })}
		</>
	);
};

export const Personnage: React.FC<{
	name: FruitName;
	e: Etat;
	position: [number, number, number];
	rotY: number;
	lean?: number;
}> = ({name, e, position, rotY, lean = 0}) => {
	const f = FRUITS[name];
	const body = useMemo(() => bodyGeometry(f), [f]);
	const breathe = Math.sin(e.t * 2.6 + f.h) * 0.008;
	const sy = 1 + breathe + e.mouth * 0.035;
	const limb = {clemence: '#ff9a3c', bastien: '#1c2340', charlotte: '#f0394f', mamie: '#8f5cc0', citron: '#22202a'}[name];
	const lids = {clemence: '#ff9d5a', bastien: '#eec01f', charlotte: '#c9187a', mamie: '#c07a3a', citron: '#e2c915'}[name];
	const lips = {clemence: '#e23b52', bastien: null, charlotte: '#8f0f3a', mamie: '#a8324a', citron: null}[name];
	return (
		<group position={position} rotation={[lean, rotY, Math.sin(e.t * 1.7 + f.h * 3) * 0.018]}>
			{[-1, 1].map((s) => (
				<group key={s} position={[f.cx(0.05) + s * 0.26, 0, 0]}>
					<mesh position={[0, LEG / 2 + 0.05, 0]}><cylinderGeometry args={[0.075, 0.075, LEG + 0.15, 12]} /><meshStandardMaterial color={limb} /></mesh>
					<mesh position={[0, 0.09, 0.1]} scale={[0.8, 0.6, 1.3]} castShadow><sphereGeometry args={[0.18, 20, 14]} /><meshStandardMaterial color={name === 'clemence' ? '#fff' : name === 'charlotte' ? '#7d57c4' : '#241a1a'} roughness={0.35} /></mesh>
				</group>
			))}
			<group position={[0, LEG, 0]} scale={[1 / Math.sqrt(sy), sy, 1 / Math.sqrt(sy)]}>
				<mesh geometry={body} castShadow receiveShadow>
					<meshPhysicalMaterial vertexColors roughness={0.38} clearcoat={0.45} clearcoatRoughness={0.3} bumpMap={f.bump ? poreTexture() : null} bumpScale={f.bump * 90} />
				</mesh>
				<Costume name={name} f={f} e={e} />
				<Eye f={f} e={e} side={-1} lidColor={lids} />
				<Eye f={f} e={e} side={1} lidColor={lids} />
				<Mouth f={f} e={e} lips={lips} />
				<Arm f={f} e={e} side={-1} color={limb} />
				<Arm f={f} e={e} side={1} color={limb} />
			</group>
		</group>
	);
};
