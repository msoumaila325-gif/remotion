import {useMemo} from 'react';
import * as THREE from 'three';

const canvasTex = (w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
	const cv = document.createElement('canvas');
	cv.width = w;
	cv.height = h;
	draw(cv.getContext('2d')!);
	const t = new THREE.CanvasTexture(cv);
	t.colorSpace = THREE.SRGBColorSpace;
	t.anisotropy = 4;
	return t;
};

const vitrail = () => canvasTex(256, 512, (g) => {
	const pal = ['#ff9f43', '#ff5e7a', '#7bd389', '#5ec8f2', '#ffd85e', '#b98af0'];
	for (let y = 0; y < 8; y++) for (let x = 0; x < 4; x++) {
		g.fillStyle = pal[(x * 3 + y * 5 + ((x * y) % 3)) % 6];
		g.fillRect(x * 64, y * 64, 64, 64);
		g.fillStyle = pal[(x + y * 2 + 3) % 6];
		g.beginPath(); g.moveTo(x * 64 + 32, y * 64 + 4); g.lineTo(x * 64 + 60, y * 64 + 32); g.lineTo(x * 64 + 32, y * 64 + 60); g.lineTo(x * 64 + 4, y * 64 + 32); g.fill();
	}
	g.strokeStyle = '#4a3a36'; g.lineWidth = 6;
	for (let y = 0; y <= 8; y++) { g.beginPath(); g.moveTo(0, y * 64); g.lineTo(256, y * 64); g.stroke(); }
	for (let x = 0; x <= 4; x++) { g.beginPath(); g.moveTo(x * 64, 0); g.lineTo(x * 64, 512); g.stroke(); }
});

const dalles = () => {
	const t = canvasTex(256, 256, (g) => {
		g.fillStyle = '#e9cfae'; g.fillRect(0, 0, 256, 256);
		g.fillStyle = '#dcbb95'; g.fillRect(0, 0, 128, 128); g.fillRect(128, 128, 128, 128);
		g.strokeStyle = '#c9a57d'; g.lineWidth = 3; g.strokeRect(0, 0, 128, 128); g.strokeRect(128, 128, 128, 128);
	});
	t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping; t.repeat.set(8, 14);
	return t;
};

const INVITES = [['#4557c4', 0.42], ['#7a3fa0', 0.4], ['#c22340', 0.4], ['#8cc152', 0.46], ['#ffb27a', 0.5], ['#5b2a86', 0.42]] as const;

const Invite: React.FC<{p: [number, number, number]; i: number; t: number; choc: number}> = ({p, i, t, choc}) => {
	const [color, r] = INVITES[i % INVITES.length];
	const y = p[1] + Math.abs(Math.sin(t * 2 + i * 1.7)) * 0.03 + choc * 0.1;
	const vers = p[2] < 0 ? 0 : Math.PI; // regarde l'autel
	return (
		<group position={[p[0], y, p[2]]} rotation={[0, vers + (p[0] > 0 ? 0.35 : -0.35), 0]}>
			<mesh castShadow><sphereGeometry args={[r, 28, 22]} /><meshPhysicalMaterial color={color} roughness={0.35} clearcoat={0.5} /></mesh>
			{[-1, 1].map((s) => (
				<group key={s} position={[s * r * 0.36, r * 0.2, r * 0.82]}>
					<mesh><sphereGeometry args={[r * 0.26 * (1 + choc * 0.25), 18, 14]} /><meshStandardMaterial color="#fff" roughness={0.2} /></mesh>
					<mesh position={[0, 0, r * 0.2]}><sphereGeometry args={[r * 0.12, 12, 10]} /><meshStandardMaterial color="#111" roughness={0.1} /></mesh>
				</group>
			))}
			<mesh position={[0, -r * 0.35, r * 0.9]} scale={[1, 0.4 + choc, 0.3]}><sphereGeometry args={[r * 0.15, 14, 10]} /><meshStandardMaterial color="#4a0a14" /></mesh>
			<mesh position={[0, r + 0.05, 0]} rotation={[0, 0, 0.3]}><cylinderGeometry args={[0.02, 0.03, 0.2, 8]} /><meshStandardMaterial color="#5b7a2a" /></mesh>
		</group>
	);
};

export const Decor: React.FC<{t: number; porte: number; choc: number}> = ({t, porte, choc}) => {
	const vit = useMemo(vitrail, []);
	const sol = useMemo(dalles, []);
	const arche = useMemo(() => Array.from({length: 64}, (_, i) => {
		const a = (i / 63) * Math.PI;
		const j = Math.sin(i * 12.9898) * 43758.5453;
		const rnd = j - Math.floor(j);
		return {p: [Math.cos(a) * (2.45 + rnd * 0.25), 1.7 + Math.sin(a) * (2.5 + rnd * 0.25), -3.7 + rnd * 0.4] as [number, number, number], s: 0.16 + rnd * 0.14, c: ['#ffd3e2', '#ffffff', '#ff9fbf', '#6fae5a', '#8cc46f'][i % 5]};
	}), []);
	const mur = '#f3dfc3';
	return (
		<>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 4]} receiveShadow><planeGeometry args={[14, 24]} /><meshLambertMaterial map={sol} /></mesh>
			<mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.012, 5]} receiveShadow><planeGeometry args={[2.7, 20]} /><meshLambertMaterial color="#b3203a" /></mesh>
			<mesh position={[0, 0.17, -2.9]} receiveShadow castShadow><boxGeometry args={[7, 0.34, 2.6]} /><meshLambertMaterial color="#f7ead6" /></mesh>
			<mesh position={[0, 4.5, -5]} receiveShadow><planeGeometry args={[14, 9]} /><meshLambertMaterial color={mur} /></mesh>
			<mesh position={[0, 4.5, 13]} rotation={[0, Math.PI, 0]}><planeGeometry args={[14, 9]} /><meshLambertMaterial color={mur} /></mesh>
			<mesh position={[0, 8.2, 4]} rotation={[Math.PI / 2, 0, 0]}><planeGeometry args={[14, 24]} /><meshLambertMaterial color="#d8b48c" /></mesh>
			{[-1, 1].map((s) => (
				<group key={s}>
					<mesh position={[s * 6, 4.5, 4]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[24, 9]} /><meshLambertMaterial color={mur} /></mesh>
					{[-2, 2, 6, 10].map((z) => (
						<group key={z}>
							<mesh position={[s * 5.95, 4.1, z]} rotation={[0, -s * Math.PI / 2, 0]}><planeGeometry args={[1.7, 3.6]} /><meshBasicMaterial map={vit} toneMapped={false} color="#ffe9d0" /></mesh>
							<mesh position={[s * 5.8, 4.5, z + 2]}><cylinderGeometry args={[0.28, 0.32, 9, 18]} /><meshLambertMaterial color="#fff1da" /></mesh>
						</group>
					))}
					<mesh position={[s * 2.55, 0.9, -3.6]}><cylinderGeometry args={[0.09, 0.09, 1.9, 12]} /><meshLambertMaterial color="#fff" /></mesh>
					<mesh position={[s * 3.4, 4.3, -4.95]}><planeGeometry args={[1.7, 3.6]} /><meshBasicMaterial map={vit} toneMapped={false} color="#ffe9d0" /></mesh>
					{[2.9, 5.1, 7.3, 9.5].map((z, k) => (
						<group key={z}>
							<mesh position={[s * 3.55, 0.55, z]} castShadow receiveShadow><boxGeometry args={[3.5, 0.14, 0.75]} /><meshLambertMaterial color="#9a5f34" /></mesh>
							<mesh position={[s * 3.55, 0.95, z + 0.4]} castShadow><boxGeometry args={[3.5, 1.1, 0.12]} /><meshLambertMaterial color="#a96a3b" /></mesh>
							<mesh position={[s * 1.75, 1.35, z + 0.4]}><sphereGeometry args={[0.2, 16, 12]} /><meshLambertMaterial color="#ffd3e2" /></mesh>
							{[0, 1, 2].map((n) => (s < 0 && k === 0 && n === 0 ? null : <Invite key={n} p={[s * (2.4 + n * 1.05), 1.05, z]} i={k * 3 + n + (s > 0 ? 2 : 0)} t={t} choc={choc} />))}
						</group>
					))}
					<group position={[s * 1.5, 0, 12.9]} rotation={[0, s * porte * 1.5, 0]}><mesh position={[-s * 0.75, 1.9, 0]}><boxGeometry args={[1.5, 3.8, 0.14]} /><meshLambertMaterial color="#7a4524" /></mesh></group>
				</group>
			))}
			<mesh position={[0, 1.9, 12.97]} rotation={[0, Math.PI, 0]}><planeGeometry args={[3, 3.8]} /><meshBasicMaterial color="#fff6df" toneMapped={false} /></mesh>
			{arche.map((o, i) => <mesh key={i} position={o.p}><sphereGeometry args={[o.s, 14, 10]} /><meshLambertMaterial color={o.c} /></mesh>)}
		</>
	);
};
