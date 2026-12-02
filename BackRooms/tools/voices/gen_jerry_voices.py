# =============================================================================
# tools/voices/gen_jerry_voices.py — Gera as vozes do Jerry (Entidade 7), dos
# Seguidores de Jerry e dos amigos quando falam de Jerry. Mesmo esquema da
# introdução (gen_intro_voices.py): vozes ABERTAS e offline (Kokoro + Piper),
# arquivo achado pelo hash FNV-1a de "quem|texto".
#
# Lê as falas de:
#   game/jerry/data.js      LINES (Jerry, conversões, amigos), SPEECH (Jerry),
#                           FOLLOWER (Seguidores), COMPANION_CONVERT (amigos)
#   game/factions/data.js   saudações dos Seguidores (FACTIONS.jerry.greet)
# e grava sounds/voices/jerry/<quem>_<hash>.mp3 + index.json.
#
# Vozes:
#   jerry       voz humana aguda e anasalada, com "aspereza" de ave (efeito
#               de papagaio: tom acima, timbre de bico, tremor rápido)
#   seguidor_m  Kokoro pm_santa, calmo e lento (fanático)
#   seguidor_f  Kokoro pf_dora + um pouco de af_nicole (sussurrado), lenta
#   amigos      a mesma voz de cada um na introdução (CAST de gen_intro_voices)
#
# Preparar: igual ao gen_intro_voices.py (mesmo venv e mesma pasta de modelos).
# Rodar:    .venv-tts/Scripts/python tools/voices/gen_jerry_voices.py [--models PASTA] [--only jerry]
# =============================================================================
import argparse
import json
import os
import re
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import gen_intro_voices as gi  # noqa: E402

ROOT = gi.ROOT
DATA = os.path.join(ROOT, 'game', 'jerry', 'data.js')
FACTIONS = os.path.join(ROOT, 'game', 'factions', 'data.js')
OUT = os.path.join(ROOT, 'sounds', 'voices', 'jerry')

COMPANIONS = ['tiago', 'rafa', 'caio', 'bia', 'duda', 'lia']

CAST = {
    'jerry': {'engine': 'kokoro', 'voice': [('pm_alex', 0.8), ('am_puck', 0.2)], 'speed': 0.98, 'pitch': 6.5, 'fx': 'parrot'},
    'seguidor_m': {'engine': 'kokoro', 'voice': 'pm_santa', 'speed': 0.9, 'pitch': -0.5},
    'seguidor_f': {'engine': 'kokoro', 'voice': [('pf_dora', 0.75), ('af_nicole', 0.25)], 'speed': 0.9, 'pitch': 0.4},
    **{c: gi.CAST[c] for c in COMPANIONS},
}

STR = r"'((?:[^'\\]|\\.)*)'"
STR_NC = r"'(?:[^'\\]|\\.)*'"


def unescape(s):
    return s.replace("\\'", "'").replace('\\n', '\n')


def block(src, name):
    m = re.search(r'export const ' + name + r' = \{(.*?)\n\};', src, re.S)
    return m.group(1) if m else ''


def entries(blk):
    """chave → lista de textos (aceita 'texto' e ['a', 'b'])."""
    out = {}
    for key, val in re.findall(r"(\w+):\s*(\[[^\]]*\]|" + STR_NC + r")", blk):
        out[key] = [unescape(s) for s in re.findall(STR, val)]
    return out


def read_lines():
    src = open(DATA, encoding='utf-8').read()
    L = entries(block(src, 'LINES'))
    S = entries(block(src, 'SPEECH'))
    F = entries(block(src, 'FOLLOWER'))
    comp_convert = unescape(re.search(r'export const COMPANION_CONVERT = ' + STR, src).group(1))
    fsrc = open(FACTIONS, encoding='utf-8').read()
    jblk = re.search(r'\n  jerry: \{(.*?)\n  \},', fsrc, re.S).group(1)
    greet = entries(re.search(r'greet: \{(.*?)\}', jblk, re.S).group(1))

    jerry = []
    for k in ('untamed', 'tamed', 'stareWarn', 'stareGo', 'visit', 'insulted'):
        jerry += L.get(k, [])
    for v in S.values():
        jerry += v
    follower = [t for v in F.values() for t in v] + [t for v in greet.values() for t in v] + L.get('convert', []) + L.get('insulted', [])
    comp = L.get('friendSees', []) + [comp_convert]

    lines = [('jerry', t) for t in jerry]
    lines += [(who, t) for who in ('seguidor_m', 'seguidor_f') for t in follower]
    lines += [(who, t) for who in COMPANIONS for t in comp]
    seen = set()
    return [l for l in lines if not (l in seen or seen.add(l))]


# ---------------------------------------------------------------------------
# Efeito de papagaio
# ---------------------------------------------------------------------------
def eq(a, sr, curve):
    """Equalização por FFT: curve(freqs Hz) → ganho linear."""
    n = len(a)
    spec = np.fft.rfft(a, n=n)
    f = np.fft.rfftfreq(n, 1 / sr)
    return np.fft.irfft(spec * curve(f), n=n).astype(np.float32)


def parrot(a, sr):
    def curve(f):
        hp = 1 / (1 + (380 / np.maximum(f, 1)) ** 4)  # sem graves (corpo pequeno)
        nasal = 1 + 1.4 * np.exp(-((f - 2300) / 700) ** 2)  # ressonância de bico
        beak = 1 + 0.6 * np.exp(-((f - 4200) / 900) ** 2)
        lp = 1 / (1 + (f / 7500) ** 6)
        return hp * nasal * beak * lp

    a = eq(a, sr, curve)
    t = np.arange(len(a)) / sr
    # aspereza: tremor rápido de amplitude + um toque de modulação em anel
    rasp = 1 - 0.16 * (0.5 + 0.5 * np.sin(2 * np.pi * 31 * t))
    ring = np.sin(2 * np.pi * 95 * t)
    return (a * rasp * 0.9 + a * ring * 0.1).astype(np.float32)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--models', default=os.path.join(os.path.dirname(__file__), 'models'))
    ap.add_argument('--only', help='gera só as falas desta voz (jerry, seguidor_m, bia…)')
    args = ap.parse_args()
    os.makedirs(OUT, exist_ok=True)
    voices = gi.Voices(args.models)
    index = {}
    for who, text in read_lines():
        if args.only and who != args.only:
            continue
        cfg = CAST[who]
        key = gi.fnv1a(who + '|' + text)
        said = gi.spoken(text)
        st = cfg.get('pitch', 0)
        speed = cfg['speed'] * (1.05 if said.endswith('!') else 1.0) / (2 ** (st / 12))
        a, sr = voices.synth(cfg, said, speed)
        a = gi.pitch_shift(gi.trim(a, sr), st)
        if cfg.get('fx') == 'parrot':
            a = parrot(a, sr)
        a = gi.finish(a, sr)
        name = f'{who}_{key}.mp3'
        gi.mp3(a, sr, os.path.join(OUT, name))
        index[key] = {'file': name, 'dur': round(len(a) / sr, 3), 'who': who, 'text': text}
        print(f'{who:10s} {len(a) / sr:4.1f}s {said}')
    path = os.path.join(OUT, 'index.json')
    if args.only:
        old = json.load(open(path, encoding='utf-8')) if os.path.exists(path) else {}
        old.update(index)
        index = old
    else:
        for f in os.listdir(OUT):  # remove vozes de falas que não existem mais
            if f.endswith('.mp3') and f not in {v['file'] for v in index.values()}:
                os.remove(os.path.join(OUT, f))
    json.dump(index, open(path, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(len(index), 'falas em', OUT)


if __name__ == '__main__':
    sys.exit(main())
