"""Tension sonore de la scène 1 du « Numéro de papa » (synthétisée)."""
import os
import numpy as np, soundfile as sf
SR = 48000; D = 17.75; N = int(D*SR); x = np.zeros(N); rng = np.random.default_rng(5)
def put(s, t, g):
    i = int(t*SR); s = s[:N-i]; x[i:i+len(s)] += s*g
t = np.arange(int(2.6*SR))/SR
boom = np.sin(2*np.pi*(36*t+14*(1-np.exp(-t*8))))*np.exp(-t*1.7)
put(boom, 8+3.95-0.75, .55)   # après « arrête d'appeler »
put(boom, 15.25, .8)          # titre
d = np.arange(int(6.4*SR))/SR
nappe = sum(np.sin(2*np.pi*f*d*(1+.0006*np.sin(2*np.pi*.4*d))) for f in (73.4, 110, 146.8, 155.6))/4
put(nappe*np.clip(d/3, 0, 1)*np.clip((6.4-d)/.8, 0, 1), 11.2, .22)
sf.write(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', 'public', 'nora', 'tension.wav'), np.tanh(x), SR)
