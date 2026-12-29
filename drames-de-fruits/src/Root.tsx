import {Composition, Still} from 'remotion';
import {Episode1} from './Episode1';
import {Miniature} from './Miniature';
import {NumeroDePapa} from './NumeroDePapa';
import timing from './timing.json';

export const Root: React.FC = () => (
	<>
		<Composition id="Episode1" component={Episode1} durationInFrames={timing.total} fps={timing.fps} width={1080} height={1920} />
		<Composition id="NumeroDePapa" component={NumeroDePapa} durationInFrames={426} fps={24} width={1080} height={1920} />
		<Still id="Miniature" component={Miniature} width={1080} height={1920} />
	</>
);
