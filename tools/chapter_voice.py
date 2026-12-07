"""Render the four timed Mandarin narrator cues from a local MeloTTS model."""
import argparse
import json
import subprocess
import tempfile
import wave
from pathlib import Path

import numpy as np
import sherpa_onnx as sherpa

def render(model, encoder):
    cues = json.loads(subprocess.check_output([
        'node', '-e', "console.log(JSON.stringify(require('./src/director').sequences.opening.slice(0,4)))"
    ], text=True))
    vits = sherpa.OfflineTtsVitsModelConfig(model=str(model/'model.int8.onnx'),
        tokens=str(model/'tokens.txt'), lexicon=str(model/'lexicon.txt'))
    config = sherpa.OfflineTtsModelConfig(vits=vits, num_threads=2)
    speaker = sherpa.OfflineTts(sherpa.OfflineTtsConfig(model=config))
    track = []
    for cue, seconds, _, line, _ in cues:
        audio = speaker.generate(line, sid=0, speed=1.02)
        rate = audio.sample_rate
        samples = np.asarray(audio.samples)
        active = np.flatnonzero(np.abs(samples)>.008)
        if not len(active): raise ValueError('Empty narration: '+cue)
        samples = samples[max(0,active[0]-int(rate*.045)):active[-1]+int(rate*.1)]
        # Preserve the entire line. Fit a long sentence using the model's pace.
        if len(samples)/rate > seconds-.22:
            adjusted = speaker.generate(line, sid=0, speed=1.02*len(samples)/rate/(seconds-.34))
            samples=np.asarray(adjusted.samples)
            active=np.flatnonzero(np.abs(samples)>.008)
            samples=samples[max(0,active[0]-int(rate*.025)):active[-1]+int(rate*.08)]
        block = np.zeros(round(seconds*rate))
        start=round(.1*rate)
        if len(samples)+start>len(block): raise ValueError('Narration exceeds '+cue)
        block[start:start+len(samples)]=samples
        track.append(block)
        print(cue,round(len(samples)/rate,2), '/',seconds, flush=True)
    with tempfile.TemporaryDirectory() as tmp:
        wav=Path(tmp)/'narration.wav'
        with wave.open(str(wav),'wb') as f:
            f.setparams((1,2,rate,0,'NONE','not compressed'))
            f.writeframes((np.clip(np.concatenate(track),-1,1)*32767).astype('<i2').tobytes())
        subprocess.run([encoder,'-hide_banner','-loglevel','error','-y','-i',str(wav),'-ar','24000',
                        '-c:a','aac','-b:a','48k','-movflags','+faststart','assets/ch01-voice.m4a'],check=True)

if __name__=='__main__':
    arg=argparse.ArgumentParser()
    arg.add_argument('model',type=Path)
    arg.add_argument('--ffmpeg',default='ffmpeg')
    opts=arg.parse_args();render(opts.model,opts.ffmpeg)
