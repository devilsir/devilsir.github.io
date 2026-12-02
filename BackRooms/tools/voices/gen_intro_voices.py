# =============================================================================
# tools/voices/gen_intro_voices.py — Gera as vozes da introdução (pt-BR) com
# modelos de voz ABERTOS e gratuitos, 100% offline:
#   * Kokoro-82M (Apache 2.0) via kokoro-onnx — vozes pm_alex, pf_dora (+ misturas)
#   * Piper (MIT) — vozes pt_BR faber, cadu, jeff (rhasspy/piper-voices)
#
# Lê as falas de game/cutscene/script.js (LINES e ARRIVAL), ajusta a velocidade
# para cada fala caber antes da próxima, normaliza o volume e grava
#   sounds/voices/intro/<quem>_<hash>.mp3  +  sounds/voices/intro/index.json
# O jogo acha o arquivo pelo hash de "quem|texto" (FNV-1a), então mudar uma fala
# sem rodar o gerador de novo só deixa aquela fala sem voz (a legenda continua).
#
# Preparar (uma vez):
#   python -m venv .venv-tts
#   .venv-tts/Scripts/python -m pip install kokoro-onnx piper-tts soundfile lameenc
#   baixe para tools/voices/models/ (não vão para o jogo):
#     kokoro-v1.0.onnx e voices-v1.0.bin
#       https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0
#     pt_BR-faber-medium.onnx(.json), pt_BR-cadu-medium.onnx(.json), pt_BR-jeff-medium.onnx(.json)
#       https://huggingface.co/rhasspy/piper-voices/tree/main/pt/pt_BR
# Rodar:  .venv-tts/Scripts/python tools/voices/gen_intro_voices.py [--models PASTA]
# =============================================================================
import argparse
import json
import os
import re
import sys

import numpy as np

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SCRIPT = os.path.join(ROOT, 'game', 'cutscene', 'script.js')
OUT = os.path.join(ROOT, 'sounds', 'voices', 'intro')

# ---------------------------------------------------------------------------
# Elenco: quem fala com qual voz.
#   engine 'kokoro': voice = nome ou [(nome, peso), ...] (mistura de estilos)
#   engine 'piper':  voice = arquivo .onnx
#   speed  velocidade base · pitch  semitons (reamostragem; + = mais agudo)
# ---------------------------------------------------------------------------
CAST = {
    'nando': {'engine': 'kokoro', 'voice': 'pm_alex', 'speed': 1.06},
    'tiago': {'engine': 'piper', 'voice': 'pt_BR-faber-medium.onnx', 'speed': 1.0},
    'rafa': {'engine': 'piper', 'voice': 'pt_BR-cadu-medium.onnx', 'speed': 1.04},
    'caio': {'engine': 'piper', 'voice': 'pt_BR-jeff-medium.onnx', 'speed': 1.1, 'pitch': 0.8},
    'bia': {'engine': 'kokoro', 'voice': 'pf_dora', 'speed': 1.08, 'pitch': 0.6},
    'duda': {'engine': 'kokoro', 'voice': [('pf_dora', 0.75), ('if_sara', 0.25)], 'speed': 1.05, 'pitch': 1.8},
    'lia': {'engine': 'kokoro', 'voice': [('pf_dora', 0.7), ('ef_dora', 0.3)], 'speed': 0.98, 'pitch': -1.0},
}

# Grafias para o sintetizador (estrangeirismos, siglas, interjeições).
SPOKEN = [
    (r'Backrooms', 'Bécrums'),
    (r'creepypasta', 'crípipásta'),
    (r'\bVHS\b', 'vê agá ésse'),
    (r'Ta-dá', 'Tadá'),
    (r'\btake\b', 'teique'),
    (r'FI-GU-RI-NO', 'fi... gu... ri... no'),
    (r'\bpro\b', 'pro'),
]


def fnv1a(s):
    h = 0x811C9DC5
    for ch in s:
        h ^= ord(ch)
        h = (h * 0x01000193) & 0xFFFFFFFF
    return '%08x' % h


def spoken(text):
    t = text.replace('…', '... ').replace('"', '').replace('“', '').replace('”', '')
    t = re.sub(r'—\s*$', '', t)  # fala cortada no meio
    t = t.replace('—', ', ')
    for a, b in SPOKEN:
        t = re.sub(a, b, t)
    # PALAVRAS EM CAIXA ALTA = grito: o sintetizador soletraria as letras
    t = re.sub(r'\b([A-ZÁÉÍÓÚÂÊÔÃÕÇ]{2,})\b', lambda m: m.group(1).capitalize(), t)
    return re.sub(r'\s+', ' ', t).strip()


# ---------------------------------------------------------------------------
# Roteiro
# ---------------------------------------------------------------------------
def read_script():
    src = open(SCRIPT, encoding='utf-8').read()
    tblock = re.search(r'export const T = \{(.*?)\};', src, re.S).group(1)
    T = {k: float(v) for k, v in re.findall(r'(\w+):\s*([\d.]+)', tblock)}
    lines = []
    lblock = re.search(r'export const LINES = \[(.*?)\n\];', src, re.S).group(1)
    for t, who, text in re.findall(r"\{ t: ([^,]+), who: '(\w+)', text: '((?:[^'\\]|\\.)*)'", lblock):
        expr = re.sub(r'T\.(\w+)', lambda m: repr(T[m.group(1)]), t)
        tt = float(eval(expr, {'__builtins__': {}}))
        # até HOLD_UNTIL a cena espera a fala acabar (game/cutscene/index.js): acelera pouco
        lines.append({'t': tt, 'who': who, 'text': text, 'cap': 1.12 if tt < T['leave'] - 0.5 else 1.3})
    lines.sort(key=lambda l: l['t'])
    for i, l in enumerate(lines):
        nxt = lines[i + 1]['t'] if i + 1 < len(lines) else l['t'] + 3.2
        l['max'] = max(1.1, min(4.6, nxt - l['t'] - 0.12))
    arrival = []
    ablock = re.search(r'export const ARRIVAL = \[(.*?)\n\];', src, re.S).group(1)
    for ms, who, text in re.findall(r"\{ ms: (\d+), who: '(\w+)', text: '((?:[^'\\]|\\.)*)'", ablock):
        arrival.append({'t': int(ms) / 1000, 'who': who, 'text': text, 'cap': 1.0})  # em sequência, sem pressa
    for i, l in enumerate(arrival):
        nxt = arrival[i + 1]['t'] if i + 1 < len(arrival) else l['t'] + 4.5
        l['max'] = max(1.5, nxt - l['t'] - 0.25)
    return lines + arrival


# ---------------------------------------------------------------------------
# Síntese
# ---------------------------------------------------------------------------
class Voices:
    def __init__(self, models):
        self.models = models
        self.kokoro = None
        self.piper = {}

    def _kokoro(self):
        if not self.kokoro:
            from kokoro_onnx import Kokoro
            self.kokoro = Kokoro(os.path.join(self.models, 'kokoro-v1.0.onnx'), os.path.join(self.models, 'voices-v1.0.bin'))
        return self.kokoro

    def synth(self, cfg, text, speed):
        if cfg['engine'] == 'kokoro':
            k = self._kokoro()
            v = cfg['voice']
            if isinstance(v, list):
                v = sum(k.get_voice_style(n) * w for n, w in v).astype(np.float32)
            audio, sr = k.create(text, voice=v, speed=float(np.clip(speed, 0.6, 1.9)), lang='pt-br')
            return np.asarray(audio, dtype=np.float32), sr
        from piper import PiperVoice, SynthesisConfig
        f = cfg['voice']
        if f not in self.piper:
            self.piper[f] = PiperVoice.load(os.path.join(self.models, f))
        voice = self.piper[f]
        syn = SynthesisConfig(length_scale=1.0 / speed, noise_scale=0.6, noise_w_scale=0.75)
        chunks = list(voice.synthesize(text, syn_config=syn))
        audio = np.concatenate([c.audio_float_array for c in chunks]).astype(np.float32)
        return audio, chunks[0].sample_rate


def trim(a, sr, thr=0.012):
    idx = np.where(np.abs(a) > thr)[0]
    if not len(idx):
        return a
    pad = int(sr * 0.04)
    return a[max(0, idx[0] - pad): min(len(a), idx[-1] + pad)]


def pitch_shift(a, st):
    """Reamostragem simples: +st semitons = mais agudo e mais curto."""
    if not st:
        return a
    r = 2 ** (st / 12)
    n = int(len(a) / r)
    return np.interp(np.arange(n) * r, np.arange(len(a)), a).astype(np.float32)


def finish(a, sr):
    a = trim(a, sr)
    a = a - np.mean(a)
    rms = np.sqrt(np.mean(a ** 2)) + 1e-9
    a = a * (0.11 / rms)  # ~ -19 dBFS RMS
    peak = np.max(np.abs(a))
    if peak > 0.89:
        a = a * (0.89 / peak)
    f = int(sr * 0.012)
    a[:f] *= np.linspace(0, 1, f)
    a[-f:] *= np.linspace(1, 0, f)
    return a


def mp3(a, sr, path):
    import lameenc
    enc = lameenc.Encoder()
    enc.set_bit_rate(64)
    enc.set_in_sample_rate(sr)
    enc.set_channels(1)
    enc.set_quality(2)
    pcm = (np.clip(a, -1, 1) * 32767).astype('<i2').tobytes()
    with open(path, 'wb') as fp:
        fp.write(enc.encode(pcm) + enc.flush())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--models', default=os.path.join(os.path.dirname(__file__), 'models'))
    ap.add_argument('--only', help='gera só as falas deste personagem')
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    voices = Voices(args.models)
    index = {}
    for l in read_script():
        if args.only and l['who'] != args.only:
            continue
        cfg = CAST.get(l['who'])
        if not cfg:
            print('sem voz para', l['who'])
            continue
        key = fnv1a(l['who'] + '|' + l['text'])
        text = spoken(l['text'])
        st = cfg.get('pitch', 0)
        r = 2 ** (st / 12)
        base = cfg['speed'] * (1.05 if text.endswith('!') else 1.0)
        speed = base / r  # a reamostragem acelera; compensa aqui
        a, sr = voices.synth(cfg, text, speed)
        a = pitch_shift(trim(a, sr), st)
        dur = len(a) / sr
        if dur > l['max'] and l['cap'] > 1:  # não cabe antes da próxima fala: fala um pouco mais rápido
            speed *= min(l['cap'], dur / l['max'] * 1.03)
            a, sr = voices.synth(cfg, text, speed)
            a = pitch_shift(trim(a, sr), st)
        a = finish(a, sr)
        name = f"{l['who']}_{key}.mp3"
        mp3(a, sr, os.path.join(OUT, name))
        index[key] = {'file': name, 'dur': round(len(a) / sr, 3), 'who': l['who'], 'text': l['text']}
        print(f"{l['who']:6s} {len(a) / sr:4.1f}s (máx {l['max']:.1f}) {text}")
    if not args.only:
        for f in os.listdir(OUT):  # remove vozes de falas que não existem mais
            if f.endswith('.mp3') and f not in {v['file'] for v in index.values()}:
                os.remove(os.path.join(OUT, f))
    else:
        old = json.load(open(os.path.join(OUT, 'index.json'), encoding='utf-8')) if os.path.exists(os.path.join(OUT, 'index.json')) else {}
        old.update(index)
        index = old
    json.dump(index, open(os.path.join(OUT, 'index.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(index), 'falas em', OUT)


if __name__ == '__main__':
    sys.exit(main())
