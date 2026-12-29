"""Génère les voix, la synchro labiale et le minutage des sous-titres.
Usage : python voix.py <dossier des modèles Piper : siwis-medium et upmc-medium>"""
import json, os, subprocess, sys
import numpy as np, soundfile as sf
from piper_tts import PiperVoice, SynthesisConfig
here = os.path.dirname(os.path.abspath(__file__)); models = sys.argv[1]
out = os.path.join(here, '..', 'public', 'voix'); os.makedirs(out, exist_ok=True)
FPS = 30; SR = 48000
# modèle, locuteur, vitesse, hauteur
CAST = {
 'citron': ('upmc-medium', 1, 0.9, 0.9),
 'charlotte': ('siwis-medium', 0, 0.92, 1.1),
 'clemence': ('upmc-medium', 0, 0.9, 1.05),
 'bastien': ('upmc-medium', 1, 0.95, 1.08),
 'mamie': ('siwis-medium', 0, 0.92, 0.87),
 'narrateur': ('siwis-medium', 0, 1.1, 1.0),
}
cache = {}
def tts(m):
    if m not in cache:
        cache[m] = PiperVoice.load(f'{models}/x-{m}/fr_FR-{m}.onnx')
    return cache[m]
t = 0.35; lines = []
for l in json.load(open(f'{here}/script.json')):
    m, sid, speed, pitch = CAST[l['who']]
    v = tts(m)
    parts = [c.audio_float_array for c in v.synthesize(l['say'], SynthesisConfig(speaker_id=sid if v.config.num_speakers > 1 else None, length_scale=1/speed))]
    pause = np.zeros(int(0.3*v.config.sample_rate)); rate = v.config.sample_rate
    samples = np.concatenate([y for p in parts for y in (p, pause)])
    tmp = f'/tmp/{l["id"]}.wav'; sf.write(tmp, samples, rate)
    dst = f'{out}/{l["id"]}.wav'
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',tmp,'-af',
      f'asetrate={int(rate*pitch)},aresample={SR},atempo={1/pitch},silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse,acompressor=threshold=-20dB:ratio=3,loudnorm=I=-15:TP=-1.5',
      '-ar',str(SR),'-ac','1',dst], check=True)
    x, _ = sf.read(dst); n = int(np.ceil(len(x)/SR*FPS)); h = SR//FPS
    e = np.array([np.sqrt(np.mean(x[i*h:(i+1)*h]**2)) if len(x[i*h:(i+1)*h]) else 0 for i in range(n)])
    e = np.clip(e/np.percentile(e, 92), 0, 1)
    start = round(t*FPS)
    lines.append({'id':l['id'],'who':l['who'],'say':l['say'],'start':start,'frames':n,'mouth':[round(float(v),2) for v in e]})
    print(l['id'], round(start/FPS,2), round(n/FPS,2)); t = start/FPS + n/FPS + l['gap']
json.dump({'fps':FPS,'total':round(t*FPS),'lines':lines}, open(f'{here}/../src/timing.json','w'), ensure_ascii=False)
print('total', t)
