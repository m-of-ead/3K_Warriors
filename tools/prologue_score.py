"""Render the chapter-one title cue. Source instruments remain in the sampler installation."""
import argparse
import functools
import math
from pathlib import Path
import subprocess
import wave

import numpy as np

RATE = 32000
DURATION = 18
SAMPLES = {
    'low': ('String Ensemble', '05n7aE2.wav', 40),
    'bow': ('String Ensemble', '16n7aD#3.wav', 51),
    'high': ('String Ensemble', '19m2aC#5.wav', 73),
    'solo': ('Horn Solo', 'HO-L_oV_nA_sus_mf_C4.wav', 60),
    'horns': ('French Horns', 'HO-4L_nA_sus_mf_D4.wav', 62),
}
LINES = [
    ('grain', .91, '汉室渐衰。饥疫连年。', .94),
    ('knot', 4.24, '岁在甲子，', .92),
    ('crowd', 6.27, '张角举兵，黄巾四起。', .94),
    ('muster', 9.55, '州郡奉诏，征募义兵。', .93),
    ('riders', 13.33, '涿郡刘备，与关羽、张飞，随军出征。', .96),
]


def speech(model, dest):
    import sherpa_onnx as sherpa
    config = sherpa.OfflineTtsVitsModelConfig(model=str(model/'model.int8.onnx'),
              tokens=str(model/'tokens.txt'), lexicon=str(model/'lexicon.txt'))
    tts = sherpa.OfflineTts(sherpa.OfflineTtsConfig(model=sherpa.OfflineTtsModelConfig(vits=config,num_threads=3)))
    for key, _, line, speed in LINES:
        take = tts.generate(line, sid=0, speed=speed)
        data = np.array(take.samples)
        edges = np.flatnonzero(abs(data)>.009)
        data = data[max(0, edges[0]-480):edges[-1]+1440]
        write(dest/('vo-'+key+'.wav'), data*.88/max(.88,abs(data).max()), take.sample_rate)


def write(path, data, rate=RATE):
    with wave.open(str(path),'wb') as f:
        f.setparams((1 if data.ndim==1 else data.shape[1],2,rate,0,'NONE','not compressed'))
        f.writeframes((np.clip(data,-1,1)*32767).astype('<i2').tobytes())


def render(root, dest, ff):
    @functools.lru_cache(None)
    def read(path):
        cmd = [ff,'-v','error','-i',str(path),'-ac','1','-ar',str(RATE),'-f','f32le','-']
        return np.frombuffer(subprocess.check_output(cmd),'<f4')

    @functools.lru_cache(None)
    def instrument(name):
        folder, file, _ = SAMPLES[name]
        a = read(next((root/folder).rglob(file)))
        onset = np.flatnonzero(abs(a)>abs(a).max()*.015)[0]
        a = a[max(0,onset-160):]
        return a / max(.008, np.percentile(abs(a),97))

    music = np.zeros((DURATION*RATE,2))
    fx = np.zeros_like(music)
    voice = np.zeros_like(music)
    duck = np.ones(len(voice))
    rng = np.random.default_rng(184)

    def place(track, at, samples, pan):
        start = round(at*RATE)
        n = min(len(samples),len(track)-start)
        if n>0:
            angle = (pan+1)*math.pi/4
            track[start:start+n] += samples[:n,None]*[math.cos(angle),math.sin(angle)]

    def note(name, at, pitch, length, level, pan, attack=.08, release=.18):
        src = instrument(name)
        t = np.arange(round(length*RATE))/RATE
        pos = t*RATE*2**((pitch-SAMPLES[name][2])/12)
        tone = np.interp(pos,np.arange(len(src)),src,right=0)
        env = np.minimum(1,t/attack)*np.minimum(1,(length-t)/release)
        place(music, at, tone*level*env*(.83+.17*np.sin(np.pi*t/length)),pan)

    # A D-F-E fragment in the lower strings, given a fifth and then an octave
    # by the horns on departure. Every entry has its own attack and release.
    for at,pitch,span,level in [
        (.65,50,1.42,.13),(2.12,53,.75,.15),(2.91,52,.89,.13),
        (4.12,50,1.28,.14),(5.53,48,.62,.13),(6.16,46,2.55,.17),
        (8.33,48,.75,.18),(9.45,50,2.49,.20),(13.12,50,1.40,.21),
        (14.49,53,.96,.23),(15.42,52,.75,.20),(16.15,57,1.76,.21)]:
        note('bow',at,pitch,span,level,-.27)
    for at,pitch,span in [(1.80,38,2.05),(4.2,38,1.67),(6.18,34,2.65),(9.3,38,2.8),
                          (13.12,38,1.38),(14.51,41,1.54),(16.14,38,1.78)]:
        note('low',at,pitch,span,.16,-.04,.24,.32)
    for at,pitch,span,level in [(6.1,69,2.65,.065),(7.48,65,1.42,.075),
                                  (9.49,69,2.38,.07),(13.22,65,1.19,.09),
                                  (14.50,69,1.54,.10),(16.16,74,1.78,.115)]:
        note('high',at,pitch,span,level,.35,.34,.35)
    for at,pitch,span,level in [(5.31,57,.72,.055),(8.27,55,.71,.08),(13.09,62,1.30,.21),
                                 (14.48,65,.83,.25),(15.40,64,.72,.235),(16.14,69,1.54,.29)]:
        note('solo',at,pitch,span,level,.12,.085,.23)
    for at,pitch,span in [(13.16,57,1.18),(14.49,60,.82),(15.43,57,.70),(16.16,62,1.67)]:
        note('horns',at,pitch,span,.16,.28,.13,.27)

    def knock(track, at, hz, duration, level, pan, noisy=.25):
        t=np.arange(round(duration*RATE))/RATE
        # Skin or wood impact with an inharmonic mode audible on a small speaker.
        core=(np.sin(2*np.pi*hz*t+1.9*(1-np.exp(-35*t)))+.46*np.sin(2*np.pi*hz*2.71*t))
        decay=np.exp(-5*t/duration)
        place(track,at,level*(core*decay+rng.normal(0,noisy,len(t))*np.exp(-65*t))*np.minimum(1,t/.003),pan)
    for at,gain in [(4.02,.19),(5.50,.125),(6.13,.32),(7.17,.18),(7.85,.15),(8.53,.20),
                    (9.29,.28),(10.15,.19),(10.75,.15),(11.40,.25),(12.02,.16),
                    (13.1,.44),(14.47,.26),(15.37,.21),(16.13,.36)]:
        knock(music,at,79,.83,gain*.72,.04)
    for at,pitch in [(9.52,50),(9.87,57),(10.20,62),(10.71,50),(11.04,57),(11.37,62),(11.86,53),(12.19,52)]:
        note('bow',at,pitch,.20,.145,-.42,.016,.095)
    # Only sounds attached to a pictured object. The grain remains in front of the orchestra.
    for at,hz,vol in [(.14,816,.24),(.31,1033,.15),(.57,688,.105)]:
        knock(fx,at,hz,.064,vol,-.31,.08)
    knock(fx,9.25,146,.37,.53,-.18,.34)
    for at,accent in [(13.05,.15),(13.21,.095),(13.62,.12),(13.78,.085),(14.23,.09),(14.40,.06)]:
        knock(fx,at,240,.11,accent,.24)
    t=np.arange(round(.34*RATE))/RATE
    friction=np.convolve(rng.normal(0,1,len(t)),np.ones(9)/9,'same')
    place(fx,4.045,friction*np.sin(np.pi*t/.34)**2*.1,-.15)

    # An asymmetric room return gives near/far cues with stable mono fold-down.
    dry=music.copy()
    for delay,gain in [(.031,.12),(.054,.09),(.093,.065),(.145,.045),(.238,.026)]:
        n=round(delay*RATE)
        music[n:]+=dry[:-n,::-1]*gain
    rest=np.interp(np.arange(len(music))/RATE,[0,12.40,12.61,13.04,13.14,17.61,18],[1,1,0,0,1,1,0])
    music*=rest[:,None]
    for key,at,_,_ in LINES:
        take=read(dest/('vo-'+key+'.wav'))
        take=take*min(4,.20/np.sqrt(np.mean(take*take)))
        place(voice,at,take,0)
        start=round(at*RATE); end=start+len(take)
        fade=int(.09*RATE); tail=int(.31*RATE)
        duck[start-fade:start]=np.linspace(1,.71,fade)
        duck[start:end]=.71
        duck[end:end+tail]=np.linspace(.71,1,tail)
    score=music+fx
    mix=music*duck[:,None]+fx+voice
    for name,track in [('score',score),('mix',mix)]:
        write(dest/(name+'.wav'),track*.86/max(abs(track).max(),.01))


if __name__=='__main__':
    p=argparse.ArgumentParser()
    p.add_argument('dest',type=Path)
    p.add_argument('--library',type=Path,default=Path('/Library/Application Support/GarageBand/Instrument Library/Sampler/Sampler Files'))
    p.add_argument('--ffmpeg',default='ffmpeg')
    p.add_argument('--model',type=Path,help='Generate fresh Mandarin takes with MeloTTS int8')
    a=p.parse_args();a.dest.mkdir(exist_ok=True,parents=True)
    if a.model:speech(a.model,a.dest)
    render(a.library,a.dest,a.ffmpeg)
