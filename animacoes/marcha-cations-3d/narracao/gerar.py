"""Grava a dublagem (MP3) e escreve falas.js, com a duração de cada fala em segundos.

Uso:  pip install edge-tts  &&  python narracao/gerar.py
Os textos são lidos de chemistry/marchaData.js e chemistry/poemaData.js.
Mudou uma fala ou quer outra voz? Edite aqui e rode de novo.
"""
import asyncio, json, pathlib, re, ssl
import edge_tts
from edge_tts import communicate

# Usa os certificados do sistema: antivírus que inspecionam HTTPS quebram a lista própria do pacote.
communicate.SSL_CTX = ssl.create_default_context()

AQUI = pathlib.Path(__file__).resolve().parent
VOZ = "pt-BR-AntonioNeural"
LIVRE = dict(rate="-5%", pitch="-6Hz")    # explicação: ritmo de aula
POEMA = dict(rate="-13%", pitch="-9Hz")   # versos de 1924: mais devagar e mais grave

# A grafia muda só no que a voz lê; a legenda continua com o texto original.
FALA = {
    "agaceele": "agá cê éle", "agadoisesse": "agá dois ésse",
    "Sendo-vos": "Sendo vus", "Lançai": "Lançái", "lançai": "lançái", "adicionai": "adicionái", "tereis": "terêis",
    "Estanoso": "Estanôso", "estanoso": "estanôso", "raticida": "ratissída",
    "piroantimoniato": "píro antimoniáto", "Estrôncio": "Istrôncio", "estrôncio": "istrôncio",
}


def textos():
    falas = {}
    livre = (AQUI.parent / "chemistry" / "marchaData.js").read_text("utf8")
    for bloco in re.split(r"(?=id: 'grupo-\d')", livre)[1:]:
        grupo = re.match(r"id: '(grupo-\d)'", bloco)[1]
        for i, t in enumerate(re.findall(r"narrationText: '(.*?)',\n", bloco)):
            falas[f"{grupo}-{i}"] = (t, LIVRE)
    poema = (AQUI.parent / "chemistry" / "poemaData.js").read_text("utf8")
    for chave, t in re.findall(r"id: '(e\d-c\d)'.*?narrationText: '(.*?)',\n", poema, re.S):
        falas[chave] = (t, POEMA)
    return falas


def pronuncia(t):
    for a, b in FALA.items():
        t = re.sub(rf"(?<![\w-]){re.escape(a)}(?![\w-])", b, t)
    return t


async def gravar(chave, texto, jeito, fila):
    async with fila:
        for tentativa in range(4):
            try:
                som, fim = b"", 0.0
                async for p in edge_tts.Communicate(pronuncia(texto), VOZ, boundary="WordBoundary", **jeito).stream():
                    if p["type"] == "audio":
                        som += p["data"]
                    else:
                        fim = (p["offset"] + p["duration"]) / 1e7
                break
            except Exception:
                if tentativa == 3:
                    raise
                await asyncio.sleep(2 * (tentativa + 1))
    (AQUI / f"{chave}.mp3").write_bytes(som)
    return chave, round(fim, 2)


async def main():
    falas, fila = textos(), asyncio.Semaphore(6)
    duracao = dict(await asyncio.gather(*(gravar(k, t, j, fila) for k, (t, j) in falas.items())))
    (AQUI / "falas.js").write_text(
        "// Gerado por gerar.py: duração de cada fala gravada, em segundos.\n"
        f"export const FALAS = {json.dumps(duracao, indent=2)};\n", "utf8", newline="\n")
    print(len(duracao), "falas,", round(sum(duracao.values())), "s,", VOZ)
    print(duracao)


asyncio.run(main())
