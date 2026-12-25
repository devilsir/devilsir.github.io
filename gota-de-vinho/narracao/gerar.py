"""Gera a narração das legendas (MP3) e tempos.js, com o instante de cada fala.

Uso:  pip install edge-tts  &&  python narracao/gerar.py [filme ...]
As falas são lidas de colecao.js (via Node). Rode de novo se mudar uma legenda ou a voz.
Sem argumentos gera os sete filmes. Com nomes, refaz só esses.
"""
import asyncio, json, pathlib, re, ssl, subprocess, sys, time
import edge_tts, edge_tts.communicate

# Usa os certificados do sistema. Antivírus que inspecionam conexões instalam o deles ali, não no Python.
edge_tts.communicate.SSL_CTX = ssl.create_default_context()

AQUI = pathlib.Path(__file__).resolve().parent
# Mesma voz da marcha dos cátions. Cada filme tem um ritmo só: o mais calmo em que todas
# as falas cabem, com cada legenda podendo se afastar até DESVIO segundos da marcação original.
VOZ, TOM, RITMO = "pt-BR-AntonioNeural", "-9Hz", -16
FOLGA, DESVIO, FIM = .3, .75, 71.2
PAUSA = .4  # silêncios maiores que isto, entre frases, são encurtados ao tocar
# A grafia muda só no que a voz lê; a legenda mostra o texto original.
FALA = {"CO₂": "cê ó dois", "O₂": "ó dois", "NADH": "ene a dê agá", "ATP": "a tê pê",
        "β-galactosidase": "beta galactosidase", "κ-caseína": "capa caseína", "pH": "pê agá", "kombucha": "kombútcha"}


def legendas():
    js = "import {films} from './colecao.js';console.log(JSON.stringify(Object.fromEntries(Object.entries(films).map(([k,f])=>[k,f.captions]))))"
    return json.loads(subprocess.run(["node", "--input-type=module", "-e", js], cwd=AQUI.parent,
                                     capture_output=True, check=True).stdout.decode("utf8"))


def pronuncia(t):
    for a, b in FALA.items():
        t = t.replace(a, b)
    return t


async def falar(texto, ritmo, fila):
    """Devolve o som, a duração já sem o excesso de silêncio e os trechos a cortar."""
    async with fila:
        for tentativa in range(4):
            try:
                som, palavras = b"", []
                async for p in edge_tts.Communicate(pronuncia(texto), VOZ, rate=f"{ritmo:+d}%", pitch=TOM, boundary="WordBoundary").stream():
                    if p["type"] == "audio":
                        som += p["data"]
                    else:
                        palavras.append((p["offset"] / 1e7, (p["offset"] + p["duration"]) / 1e7))
                break
            except Exception:
                if tentativa == 3:
                    raise
                await asyncio.sleep(2 * (tentativa + 1))
    cortes = [[round(a + PAUSA * .6, 3), round(b - PAUSA * .4, 3)]
              for (_, a), (b, _) in zip(palavras, palavras[1:]) if b - a > PAUSA + .02]
    return som, palavras[-1][1] - sum(b - a for a, b in cortes), cortes


def encaixar(cues, d):
    """Início de cada fala, o mais perto possível da marcação original. None se não couber."""
    n, tarde, s = len(cues), [0] * len(cues), []
    prox = FIM + FOLGA
    for i in reversed(range(n)):
        prox = tarde[i] = min(cues[i][0] + DESVIO, prox - d[i] - FOLGA)
    livre = 0
    for i in range(n):
        x = max(livre, min(cues[i][0], tarde[i]))
        if x > tarde[i] + 1e-6 or x < cues[i][0] - DESVIO:
            return None
        s.append(x)
        livre = x + d[i] + FOLGA
    return s


async def gerar(filme, cues, fila):
    ritmo = RITMO
    while True:
        falas = await asyncio.gather(*(falar(t, ritmo, fila) for _, _, t in cues))
        d = [f[1] for f in falas]
        inicios = encaixar(cues, d)
        if inicios:
            break
        base = ritmo
        while not encaixar(cues, [x * (100 + base) / (100 + ritmo) for x in d]):
            ritmo += 1
        ritmo = max(ritmo, base + 1)
    (AQUI / filme).mkdir(exist_ok=True)
    saida = []
    for i, (som, dur, cortes) in enumerate(falas):
        (AQUI / filme / f"{i}.mp3").write_bytes(som)
        prox = inicios[i + 1] if i + 1 < len(cues) else 72
        fim = min(max(cues[i][1], inicios[i] + dur + .2), prox - .1)
        saida.append([round(inicios[i], 2), round(fim, 2), round(dur, 2), cortes])
    desvio = max(abs(s - c[0]) for s, c in zip(inicios, cues))
    print(f"{filme}: ritmo {ritmo:+d}%, maior deslocamento de legenda {desvio:.2f} s", flush=True)
    return filme, saida


async def main():
    todos, fila = legendas(), asyncio.Semaphore(12)
    arquivo = AQUI / "tempos.js"
    antigo = re.search(r"tempos=(\{.*\});", arquivo.read_text("utf8")) if arquivo.exists() else None
    tempos = json.loads(antigo[1]) if antigo else {}
    tempos.update(await asyncio.gather(*(gerar(f, todos[f], fila) for f in sys.argv[1:] or todos)))
    arquivo.write_text(
        "// Gerado por gerar.py. Por filme e legenda: [início, fim da legenda, duração da fala, silêncios a cortar], em segundos.\n"
        f"export const versao={int(time.time())};\n"
        f"export const tempos={json.dumps(tempos, separators=(',', ':'))};\n", "utf8", newline="\n")


sys.stdout.reconfigure(encoding="utf8")
asyncio.run(main())
