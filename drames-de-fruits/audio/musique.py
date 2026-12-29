"""Compose la musique et les bruitages (100 % synthétisés, donc libres de droits)."""
import json, os
import numpy as np, soundfile as sf
here = os.path.dirname(os.path.abspath(__file__)); SR = 48000
T = json.load(open(f'{here}/../src/timing.json')); FPS = T['fps']
S = {l['id']: l['start']/FPS for l in T['lines']}; E = {l['id']: (l['start']+l['frames'])/FPS for l in T['lines']}
N = int(T['total']/FPS*SR)+SR; bed = np.zeros(N); fx = np.zeros(N); rng = np.random.default_rng(3)
f = lambda m: 440*2**((m-69)/12)
def put(b, x, t, g=1.0):
    i = int(t*SR); x = x[:max(0, len(b)-i)]; b[i:i+len(x)] += x*g
def tt(d): return np.arange(int(d*SR))/SR
def env(n, a, r):
    e = np.ones(n); a = int(a*SR); r = int(r*SR); a=min(a,n//2); r=min(r,n//2)
    e[:a] = np.linspace(0,1,a); e[n-r:] *= np.linspace(1,0,r); return e
def lp(x, c):
    X = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1/SR); return np.fft.irfft(X/(1+(fr/c)**4), len(x))
def organ(m, d): t = tt(d); return sum(np.sin(2*np.pi*f(m)*k*t)*a for k,a in [(1,1),(2,.5),(3,.2),(4,.25),(8,.06)])*env(len(t),.05,.25)
def strings(m, d, a=.15, r=.3):
    t = tt(d); vib = .004*np.sin(2*np.pi*5.3*t)/5.3*f(m)
    x = sum(((f(m)*det*t+vib) % 1)*2-1 for det in (.996,1,1.004)); return lp(x, 2200)/3*env(len(t), a, r)
def pizz(m): t = tt(.35); return (np.sin(2*np.pi*f(m)*t)+.4*np.sin(4*np.pi*f(m)*t))*np.exp(-t*13)
def piano(m, d=1.8): t = tt(d); return sum(np.sin(2*np.pi*f(m)*k*t)*np.exp(-t*(1.8+k))/k for k in (1,2,3,4))
def boom(): t = tt(2.2); return np.sin(2*np.pi*(38*t+18*(1-np.exp(-t*9))))*np.exp(-t*2.1)+lp(rng.normal(size=len(t)),500)*np.exp(-t*7)*1.4
def noise(d, c): return lp(rng.normal(size=int(d*SR)), c)
def dundun(t0):
    for i,(dt,ms,d) in enumerate([(0,(45,57,60,64),.3),(.36,(44,56,59,65),.3),(.72,(41,53,56,59,63,68),1.7)]):
        for m in ms: put(fx, strings(m, d, .01, .25 if i<2 else 1.1), t0+dt, .22)
        put(fx, boom(), t0+dt, .35 if i<2 else .75)
def tension(a, b, g=.10):
    ch = [(45,52,57,60),(41,48,57,60),(38,50,53,57),(40,47,56,59)]; t = a; i = 0
    while t < b-.05:
        d = min(2.4, b-t)
        for m in ch[i%4]: put(bed, strings(m, d+.2, .3, .4), t, g)
        for k in range(int(d/.3)): put(bed, pizz(ch[i%4][0]), t+k*.3, g*1.8)
        t += d; i += 1
def comique(a, b, g=.2):
    seq = [57,64,60,64,56,64,59,64,55,63,58,63,56,60,52,56]; t = a; i = 0
    while t < b-.1: put(bed, pizz(seq[i%16]), t, g); t += .24; i += 1
# 1. mariage
for i,ms in enumerate([(48,60,64,67),(53,60,65,69),(55,59,62,67)]):
    t = i*1.4; d = min(1.5, S['charlotte1']-.12-t)
    if d > .1:
        for m in ms: put(bed, organ(m, d), t, .05)
# porte
d = S['charlotte1']-.15; put(fx, boom(), d, .8); put(fx, noise(.5,2500)*np.exp(-tt(.5)*14), d, 1.3)
tension(S['clemence1']-.2, S['charlotte4']-.15)
put(fx, noise(1.2,3000)*np.linspace(0,1,int(1.2*SR))**3, S['charlotte4']-1.25, .5)
dundun(E['charlotte4']+.1)
comique(S['bastien2'], S['mamie1']-.2)
put(fx, boom(), S['mamie1']-.05, .7)
t = S['mamie2']; mel = [69,72,76,75,72,69,68,71,64,69]; i = 0
while t < S['mamie4']-.4:
    put(bed, piano(mel[i%10]), t, .13); put(bed, piano([45,41,38,40][(i//3)%4], 2.4), t, .10 if i%3==0 else 0); t += .62; i += 1
# coeur
a, b = E['mamie4']+.1, S['citron2']-.1; t = a; gap = .75
while t < b-.3:
    for o,g in ((0,.9),(.2,.6)):
        x = tt(.25); put(fx, np.sin(2*np.pi*(48*x))*np.exp(-x*16), t+o, g)
    t += gap; gap *= .88
for m in (57,63,69): put(bed, strings(m, b-a, b-a-.1, .05), a, .16)
comique(S['citron2'], S['clemence6']-.5, .17)
dundun(E['clemence6']+.02)
# générique
t = S['fin']-.1; i = 0
while t < N/SR-1.2:
    put(bed, pizz([57,60,64,60][i%4]+12*(i%8>3)), t, .14)
    if i%4==0: put(bed, boom()[:SR//3]*np.exp(-tt(1/3)*6), t, .35)
    if i%4==2: put(bed, noise(.15,6000)*np.exp(-tt(.15)*28), t, .5)
    if i%8==0:
        for m in [(45,57,60,64),(41,53,57,60),(43,55,59,62)][(i//8)%3]: put(bed, strings(m,1.7), t, .06)
    t += .21; i += 1
# baisse la musique sous les voix
duck = np.ones(N)
for l in T['lines']: duck[int((S[l['id']]-.1)*SR):int((E[l['id']]+.1)*SR)] = .55
k = int(.12*SR); duck = np.convolve(duck, np.ones(k)/k, 'same')
def rev(x):
    ir = rng.normal(size=int(1.1*SR))*np.exp(-tt(1.1)*5); L = len(x)+len(ir)
    w = np.fft.irfft(np.fft.rfft(x,L)*np.fft.rfft(ir,L),L)[:len(x)]; return x+.22*w/np.max(np.abs(w))*np.max(np.abs(x))
mix = rev(bed*duck)*1.0 + rev(fx)*.75
mix = np.tanh(mix*1.1)*.8; end = int(T['total']/FPS*SR); mix = mix[:end]; mix[-SR//2:] *= np.linspace(1,0,SR//2)
sf.write(f'{here}/../public/musique.wav', mix, SR); print('peak', abs(mix).max(), 'rms', np.sqrt((mix**2).mean()))
