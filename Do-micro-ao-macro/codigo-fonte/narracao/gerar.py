"""Gera a narração das legendas (MP3) e src/data/narracao.json, com a duração e o instante de cada palavra.

Uso:  pip install edge-tts  &&  python narracao/gerar.py   (dentro de codigo-fonte)
As legendas são lidas de src/data/chapters.js. Rode de novo se mudar uma legenda ou a voz, e recompile.
Mesma voz do poema da marcha dos cátions (animacoes/marcha-cations-poema/narracao/gerar.py).
"""
import asyncio, json, pathlib, re, time
import edge_tts

RAIZ = pathlib.Path(__file__).resolve().parent.parent
DESTINO = RAIZ / "public" / "narracao"
VOZ = dict(voice="pt-BR-AntonioNeural", rate="-16%", pitch="-9Hz")
# Como a voz deve dizer cada palavra da tela. A grafia muda só no que a voz lê; a legenda não muda.
FALA = {
    "&": "e", "—": ",", "·": ".", "+1": "mais um", "0": "zero",
    "up": "âp", "down": "dáun", "Quark": "Quárk", "quark": "quárk", "quarks": "quárks",
    "Carbono-12": "Carbono doze", "400": "quatrocentos", "km": "quilômetros", "100": "cem",
    "1,28": "um vírgula vinte e oito", "segundo-luz": "segundo luz", "Terra-Lua": "Terra Lua",
    "(M31)": ", M trinta e um", "(M33)": ", M trinta e três", "Golgi": "Gólgi",
}


def textos():
    js = (RAIZ / "src/data/chapters.js").read_text("utf8")
    return {k: (s, d) for k, s, d in re.findall(r"id: '(.*?)'.*?subject: '(.*?)'.*?detail: '(.*?)'", js, re.S)}


def pronuncia(palavra):
    nucleo = palavra.rstrip(".,;:")
    return FALA.get(palavra) or FALA.get(nucleo, nucleo) + palavra[len(nucleo):]


async def gerar(chave, assunto, detalhe, fila):
    # pausa entre o título e a legenda, como na cartela de cada ato do poema
    faladas = [pronuncia(p) for p in assunto.split()]
    faladas[-1] += "."
    faladas += [pronuncia(p) for p in detalhe.split()]
    texto = re.sub(r" ([.,])", r"\1", " ".join(faladas)).replace(",,", ",")
    async with fila:
        for tentativa in range(4):
            try:
                som, palavras = b"", []
                async for p in edge_tts.Communicate(texto, boundary="WordBoundary", **VOZ).stream():
                    if p["type"] == "audio":
                        som += p["data"]
                    else:
                        palavras.append((p["offset"] / 1e7, p["duration"] / 1e7))
                break
            except Exception:
                if tentativa == 3:
                    raise
                await asyncio.sleep(2 * (tentativa + 1))
    (DESTINO / f"{chave}.mp3").write_bytes(som)
    fim = palavras[-1][0] + palavras[-1][1]
    # quantas palavras a voz diz em cada palavra da tela (um travessão não tem nenhuma)
    conta = [len(re.findall(r"[^\s.,;:]+", f)) for f in faladas]
    if sum(conta) == len(palavras):
        inicios, i = [], 0
        for c in conta:
            inicios.append(round(palavras[min(i, len(palavras) - 1)][0], 2)); i += c
    else:
        print("  tempos aproximados:", chave, sum(conta), len(palavras))
        tam = [len(f) + 1 for f in faladas]
        t0 = palavras[0][0]
        inicios = [round(t0 + (fim - t0) * sum(tam[:i]) / sum(tam), 2) for i in range(len(tam))]
    return chave, [round(fim, 2), inicios]


async def main():
    DESTINO.mkdir(parents=True, exist_ok=True)
    fila, falas = asyncio.Semaphore(6), textos()
    saida = dict(await asyncio.gather(*(gerar(k, s, d, fila) for k, (s, d) in falas.items())))
    print(len(saida), "falas,", round(sum(v[0] for v in saida.values())), "s")
    (RAIZ / "src/data/narracao.json").write_text(
        json.dumps({"versao": int(time.time()), "falas": saida}, separators=(",", ":")) + "\n", "utf8", newline="\n")


asyncio.run(main())