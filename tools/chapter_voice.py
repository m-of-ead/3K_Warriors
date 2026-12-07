"""Produce a synchronized original score and Mandarin narration for the first chapter."""
import argparse
import json
from pathlib import Path
import subprocess
import tempfile
import wave

import numpy as np
import sherpa_onnx as sherpa

RATE = 24000
OPENING_SECONDS = 30.5
ENDING_SECONDS = 7
D = 146.832  # the same pitch as the battlefield's low string


def score():
    total = OPENING_SECONDS + ENDING_SECONDS
    music = np.zeros(round(total*RATE))
    rng = np.random.default_rng(184)

    def put(at, samples):
        start = round(at*RATE)
        count = min(len(samples), len(music)-start)
        music[start:start+count] += samples[:count]

    def note(at, length, step, volume, instrument):
        t = np.arange(round(RATE*length))/RATE
        hz = D*2**(step/12)
        phase = 2*np.pi*hz*t + .12*np.sin(2*np.pi*4.6*t)
        if instrument == 'pluck':
            wavelet = sum(np.sin(n*phase)*np.exp(-t*(2.5+n*1.9))/n for n in (1,2,3,5,7))
            envelope = np.minimum(1,t/.008)
        else:
            wavelet = np.sin(phase)+.28*np.sin(2*phase)+.13*np.sin(3*phase)
            envelope = np.minimum(1,t/.18)*np.minimum(1,(length-t)/.48)
        put(at, volume*wavelet*envelope*np.minimum(1,(length-t)/.06))

    def drum(at, strength):
        t = np.arange(round(RATE*.71))/RATE
        body = np.sin(2*np.pi*(67*t+1.7*(1-np.exp(-19*t))))*np.exp(-6*t)
        skin = np.sin(2*np.pi*141*t)*np.exp(-17*t)+rng.normal(0,.22,len(t))*np.exp(-43*t)
        put(at,strength*(body+.32*skin)*np.minimum(1,t/.009))

    # A three-note question over the empty well. The same intervals return
    # above the muster drums and resolve when Liu Bei sees the village again.
    phrases=[
        (0, [(0,7),(.85,5),(1.75,0)]), (4, [(0,0),(.80,3),(1.62,7),(2.42,10)]),
        (8, [(0,7),(.74,10),(1.58,12),(2.46,7)]),
        (12, [(0,12),(.86,10),(1.72,7),(2.62,17),(3.40,12)]),
        (16.5, [(0,-5),(1.32,0)]), (19.5, [(0,7),(.68,5),(1.33,3),(2.10,0)]),
        (22.5, [(0,5),(1,3),(2,0)]), (25.5, [(0,7),(.79,10),(1.61,12)]),
        (28.5, [(0,12),(.51,17),(1,19)]),
        (30.5, [(0,12),(1.0,10),(2.05,7),(3.35,5),(4.48,7),(5.68,0)])]
    for at, melody in phrases:
        for i,(lag,step) in enumerate(melody):
            note(at+lag,.94 if at<30 else 1.25,step+12,.21,'pluck')
            if i in (0,len(melody)-1):
                note(at+lag,.94,step+12,.085,'bow')
    for at, span, step in [(0,4,0),(4,4,-2),(8,4,3),(12,4.45,0),(16.5,3,-5),
                            (19.5,3,0),(22.5,3,-2),(25.5,3,5),(28.5,2,7),(30.5,3,5),(33.5,3.9,0)]:
        note(at,span,step-12,.15,'bow')
        note(at+.13,span-.18,step-5,.08,'bow')
    for start,pace,count in [(3.24,.54,2),(4.18,.91,4),(8.04,.58,7),(12.03,.61,7),
                             (16.56,1.27,2),(19.58,.43,7),(22.6,.80,3),(25.6,.63,4),
                             (28.52,.36,5),(30.65,1.08,3)]:
        for i in range(count):
            drum(start+pace*i,.46 if i%3==0 else .25)
    # Leave a clean cut both at player handoff and on the separate epilogue cue.
    for cut in (OPENING_SECONDS,total):
        end=round(cut*RATE); n=round(.22*RATE)
        music[end-n:end]*=np.linspace(1,0,n)
    return music


def voiced_line(speaker,line,limit):
    def speak(speed):
        a=speaker.generate(line,sid=0,speed=speed)
        data=np.asarray(a.samples)
        loud=np.flatnonzero(np.abs(data)>.008)
        if not len(loud):raise ValueError(line)
        data=data[max(0,loud[0]-round(a.sample_rate*.035)):loud[-1]+round(a.sample_rate*.07)]
        return np.interp(np.arange(round(len(data)*RATE/a.sample_rate))*a.sample_rate/RATE,
                         np.arange(len(data)),data)
    s=speak(.94)
    if len(s)>limit*RATE:s=speak(.94*len(s)/(RATE*(limit-.10)))
    if len(s)>limit*RATE:raise ValueError('Line exceeds its cue: '+line)
    rms=np.sqrt(np.mean(s*s))
    return s*min(4,.170/max(.001,rms))


def render(model,encoder):
    timings=json.loads(subprocess.check_output(['node','-e',
        "console.log(JSON.stringify(require('./src/director').sequences))"],text=True))
    # Keep the existing battlefield and epilogue stems on their original cue clock.
    # The new overture is mixed separately and joined at the first camp downbeat.
    from prologue_score import speech, render as title_score, DURATION
    battlefield = [row for row in timings['opening'] if row[0].startswith('C')]
    cut = OPENING_SECONDS - sum(row[1] for row in battlefield)
    if sum(row[1] for row in timings['opening'] if row[0].startswith('P')) != DURATION:
        raise ValueError('Painted prologue and soundtrack timing differ')
    if sum(row[1] for row in timings['ending'])!=ENDING_SECONDS:raise ValueError('Ending mix timing changed')
    music=score()
    voices=np.zeros_like(music)
    duck=np.ones_like(music)
    vits=sherpa.OfflineTtsVitsModelConfig(model=str(model/'model.int8.onnx'),tokens=str(model/'tokens.txt'),lexicon=str(model/'lexicon.txt'))
    speaker=sherpa.OfflineTts(sherpa.OfflineTtsConfig(model=sherpa.OfflineTtsModelConfig(vits=vits,num_threads=2)))
    at=cut
    for cue,seconds,_,line,_ in battlefield+timings['ending']:
        if line and cue not in ('E01','C04','C05'):
            sound=voiced_line(speaker,line,seconds-.35)
            start=round((at+.17)*RATE);end=start+len(sound)
            voices[start:end]=sound
            # Timbre and bass remain audible beneath words; phrases breathe in the gaps.
            fade=round(.12*RATE);tail=round(.18*RATE)
            duck[start-fade:start]=np.linspace(1,.63,fade);duck[start:end]=.63
            duck[end:end+tail]=np.linspace(.63,1,len(duck[end:end+tail]))
            print(cue,round(len(sound)/RATE,2),line,flush=True)
        at+=seconds
    bed=music*.67*duck
    mix=np.tanh(1.22*(voices+bed))
    mix*=.93/np.max(np.abs(mix))
    print('Voice / music RMS dB during lines',round(20*np.log10(np.linalg.norm(voices)/np.linalg.norm(bed[duck==.63])),1),flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        wav=Path(tmp)/'mix.wav'
        with wave.open(str(wav),'wb') as f:
            f.setparams((1,2,RATE,0,'NONE','not compressed'));f.writeframes((mix*32767).astype('<i2').tobytes())
        folder=Path(tmp)
        speech(model,folder)
        title_score(Path('/Library/Application Support/GarageBand/Instrument Library/Sampler/Sampler Files'),folder,encoder)
        layout='aresample=32000,aformat=channel_layouts=stereo'
        filters=f'[0:a]volume=-0.8dB,{layout}[p];[1:a]atrim=start={cut},asetpts=PTS-STARTPTS,{layout}[c];[p][c]concat=n=2:v=0:a=1[out]'
        subprocess.run([encoder,'-v','error','-y','-i',str(folder/'mix.wav'),'-i',str(wav),
                        '-filter_complex',filters,'-map','[out]','-c:a','aac','-b:a','72k',
                        '-movflags','+faststart','assets/ch01-voice.m4a'],check=True)

if __name__=='__main__':
    parser=argparse.ArgumentParser();parser.add_argument('model',type=Path);parser.add_argument('--ffmpeg',default='ffmpeg')
    arg=parser.parse_args();render(arg.model,arg.ffmpeg)
