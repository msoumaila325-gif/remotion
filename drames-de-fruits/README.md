# Gros Pépins

Mini-série verticale (1080×1920) de drames entre fruits, faite avec Remotion et Three.js.

- `npm install`, puis `npm run dev` pour ouvrir le studio et `npm run render` pour exporter l'épisode 1.
- `audio/script.json` : les répliques. `src/scenario.ts` : les plans, les poses et les émotions. `src/fruits.ts` : la forme et la couleur de chaque fruit.
- Après un changement de réplique : `python audio/voix.py <dossier des modèles>`, puis `python audio/musique.py`. Les voix, la synchro labiale et les sous-titres sont recalculés.
  Paquets Python : `piper-tts numpy soundfile`. Modèles : `vits-piper-fr_FR-siwis-medium` et `vits-piper-fr_FR-upmc-medium` (publications `tts-models` de k2-fsa/sherpa-onnx), décompressés dans `x-siwis-medium` et `x-upmc-medium`.

## Crédits à garder dans la description des vidéos

Voix de synthèse Piper : corpus SIWIS (CC BY 4.0) et UPMC Pierre et Jessica (CC BY-SA 4.0). Musique et bruitages : synthétisés par `audio/musique.py`.
Police : Lilita One (OFL). Remotion : voir `LICENSE.md` à la racine.
