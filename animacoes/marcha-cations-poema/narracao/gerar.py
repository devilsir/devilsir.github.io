"""Gera a narração do poema (MP3) e tempos.js, com a duração e o instante de cada palavra.

Uso:  pip install edge-tts  &&  python narracao/gerar.py
Os versos são lidos dos próprios scene-N.html. Rode de novo se mudar um verso ou a voz.
"""
import asyncio, json, pathlib, re, time
import edge_tts

AQUI = pathlib.Path(__file__).resolve().parent
VOZES = {
    "antonio": dict(voice="pt-BR-AntonioNeural", rate="-16%", pitch="-9Hz"),
    "thalita": dict(voice="pt-BR-ThalitaMultilingualNeural", rate="-12%", pitch="-3Hz"),
}
# O poema brinca com as fórmulas ditas em voz alta: a voz precisa soletrá-las.
# A grafia muda só no que a voz lê; a legenda mostra o verso original.
FALA = {
    # HCl e H₂S, como se dizem as letras: "agá cê éle" e "agá dois ésse"
    "agaceele": "agá cê éle", "agadoiesse": "agá dois ésse",
    # formas antigas: pronome átono, imperativos e futuro com a sílaba tônica marcada
    "Sendo-vos": "Sendo vus", "Lançai": "Lançái", "adicionai": "adicionái", "tereis": "terêis",
    # nomes químicos: tônica e timbre das vogais
    "Estanoso": "Estanôso", "estânico": "estânico", "raticida": "ratissída",
    "piroantimoniato": "píro antimoniáto", "Estrôncio": "Istrôncio", "estrôncio": "istrôncio",
}
ATOS = ["Ato primeiro", "Ato segundo", "Ato terceiro", "Ato quarto"]


def textos():
    falas = {}
    for n in range(1, 5):
        html = (AQUI.parent / "scenes" / f"scene-{n}.html").read_text("utf8")
        titulo, epigrafe = (re.search(rf"{k}: '(.*?)'", html)[1] for k in ("titulo", "epigrafe"))
        falas[f"{n}-ato"] = f"{ATOS[n - 1]}. {titulo}. {epigrafe}"
        for i, v in enumerate(re.findall(r"\{ t: '(.*?)'", html)):
            falas[f"{n}-{i}"] = v
    falas["4-fim"] = "E a cor, enfim, disse o nome de cada metal."
    # epílogo: o texto falado está em data-fala, em scene-4.html
    for i, t in enumerate(re.findall(r'data-fala="(.*?)"', html)):
        falas[f"4-ep{i}"] = t
    return falas


def pronuncia(t):
    for a, b in FALA.items():
        t = re.sub(rf"(?<![\\w-]){re.escape(a)}(?![\\w-])", b, t)
    # vírgula no verso que continua no seguinte: a voz suspende em vez de encerrar
    return t if t[-1] in ".,;:" else t + ","


async def gerar(voz, chave, texto, fila):
    async with fila:
        for tentativa in range(4):
            try:
                som, palavras = b"", []
                async for p in edge_tts.Communicate(pronuncia(texto), boundary="WordBoundary", **VOZES[voz]).stream():
                    if p["type"] == "audio":
                        som += p["data"]
                    else:
                        palavras.append((p["offset"] / 1e7, p["duration"] / 1e7))
                break
            except Exception:
                if tentativa == 3:
                    raise
                await asyncio.sleep(2 * (tentativa + 1))
    destino = AQUI / voz / f"{chave}.mp3"
    destino.parent.mkdir(exist_ok=True)
    for tentativa in range(5):  # no Windows o arquivo pode estar aberto por um instante (servidor, navegador)
        try:
            destino.write_bytes(som)
            break
        except OSError:
            if tentativa == 4:
                raise
            await asyncio.sleep(1)
    fim = palavras[-1][0] + palavras[-1][1]
    inicios = [round(p[0], 2) for p in palavras]
    n = len(texto.split())
    if len(inicios) != n:  # a pronúncia mudou a contagem: reparte pelo tamanho das palavras
        tam, soma, inicios0 = [len(w) + 1 for w in texto.split()], 0, inicios[0]
        inicios = []
        for t in tam:
            inicios.append(round(inicios0 + (fim - inicios0) * soma / sum(tam), 2)); soma += t
    return chave, [round(fim, 2), inicios]


async def main():
    falas, fila, saida = textos(), asyncio.Semaphore(6), {}
    for voz in VOZES:
        saida[voz] = dict(await asyncio.gather(*(gerar(voz, k, t, fila) for k, t in falas.items())))
        print(voz, len(saida[voz]), "falas,", round(sum(v[0] for v in saida[voz].values())), "s")
    (AQUI / "tempos.js").write_text(
        "// Gerado por gerar.py: por voz e fala, [duração, início de cada palavra] em segundos.\n"
        f"window.FALAS_V = {int(time.time())};\n"
        f"window.FALAS = {json.dumps(saida, separators=(',', ':'))};\n"
        f"window.VERSOS = {json.dumps({t: k for k, t in falas.items()}, ensure_ascii=False, separators=(',', ':'))};\n", "utf8", newline="\n")


asyncio.run(main())
