#!/usr/bin/env python3
"""CHAT CHAOS · servidor da sala (só biblioteca padrão).

Uso: python server.py            abre o jogo no navegador deste computador
     python server.py --sem-abrir --porta 8765 [--so-aqui: sem rede, para testes]

Este computador é o do professor. Os celulares entram pelo endereço ou QR code mostrado no jogo
e só recebem a página do aluno: nem o banco de questões, nem os comandos da partida.
"""
from http.server import ThreadingHTTPServer, SimpleHTTPRequestHandler
from pathlib import Path
from urllib.parse import unquote, urlsplit, parse_qs
import hmac, json, math, os, secrets, socket, sys, tempfile, threading, time, webbrowser

ROOT = Path(__file__).resolve().parent
PORT = 8765
CHAVE = secrets.token_urlsafe(6)          # libera o painel do professor em outro computador
LOCK = threading.Lock()
QUESTIONS_FILE = ROOT / "teacher-questions.json"
MAX_BYTES = 1024 * 1024
TIPOS = {".html": "text/html; charset=utf-8", ".js": "text/javascript; charset=utf-8", ".css": "text/css; charset=utf-8",
         ".svg": "image/svg+xml", ".woff2": "font/woff2", ".jpg": "image/jpeg", ".png": "image/png", ".ico": "image/x-icon"}
ALUNO = {"/buzzer.html", "/js/arte.js", "/assets/fontes/jakarta.woff2", "/favicon.ico"}

GAME = {
    "round": "", "teams": [], "winner": None, "buzzes": [], "paused": False, "startedAt": time.time(),
    "mode": "projector", "gameId": secrets.token_urlsafe(8), "lobby": False, "question": None,
    "members": {}, "votes": {}, "voteClosed": False, "voteResults": None,
    "timeLimitSeconds": 0, "voteDeadline": None, "pauseStarted": None,
}


def inteiro(valor):
    return isinstance(valor, int) and not isinstance(valor, bool)


# ---------------------------------------------------------------- questões do professor
def validate_questions(data):
    if not isinstance(data, dict) or not isinstance(data.get("questions"), list) or len(data["questions"]) > 500:
        return None
    ids, clean = set(), []
    for q in data["questions"]:
        if not isinstance(q, dict) or not isinstance(q.get("id"), str) or not q["id"].strip():
            return None
        if q["id"] in ids or len(q["id"]) > 100:
            return None
        ids.add(q["id"])
        if any(not isinstance(q.get(f), str) or len(q[f]) > 4000 for f in ("mode", "prompt", "chat", "slang", "explain")):
            return None
        if not inteiro(q.get("chapter")) or q["chapter"] not in range(4):
            return None
        if not inteiro(q.get("correct")) or q["correct"] not in range(4):
            return None
        a = q.get("answers")
        if not isinstance(a, list) or len(a) != 4 or any(not isinstance(x, str) or len(x) > 9000 for x in a):
            return None
        entry = {k: q[k] for k in ("id", "chapter", "mode", "prompt", "chat", "slang", "answers", "correct", "explain")}
        if "contextPt" in q:
            if not isinstance(q["contextPt"], str) or len(q["contextPt"]) > 4000:
                return None
            entry["contextPt"] = q["contextPt"]
        if "replaces" in q:
            if not inteiro(q["replaces"]) or not 0 <= q["replaces"] < 10000:
                return None
            entry["replaces"] = q["replaces"]
        clean.append(entry)
    return clean


def read_questions():
    if not QUESTIONS_FILE.is_file():
        return {"exists": False, "questions": []}
    try:
        clean = validate_questions({"questions": json.loads(QUESTIONS_FILE.read_text(encoding="utf-8"))})
        if clean is None:
            raise ValueError("formato inválido")
        return {"exists": True, "questions": clean}
    except (ValueError, OSError) as exc:
        return {"error": f"Não foi possível ler teacher-questions.json: {exc}"}


def write_questions(questions):
    """Gravação atômica: uma queda no meio não deixa o arquivo pela metade."""
    fd, tmp = tempfile.mkstemp(prefix=".chat-chaos-", suffix=".tmp", dir=ROOT)
    try:
        with os.fdopen(fd, "w", encoding="utf-8") as stream:
            json.dump(questions, stream, ensure_ascii=False, indent=2)
            stream.flush()
            os.fsync(stream.fileno())
        os.replace(tmp, QUESTIONS_FILE)
    finally:
        if os.path.exists(tmp):
            os.unlink(tmp)


# ---------------------------------------------------------------- partida
def tallies():
    out = []
    for team in GAME["teams"]:
        i = team["index"]
        ballots = [v["choice"] for v in GAME["votes"].values() if v["teamIndex"] == i]
        counts = [ballots.count(c) for c in range(4)]
        top = max(counts)
        winners = [c for c, n in enumerate(counts) if n == top] if top else []
        out.append({"teamIndex": i, "teamName": team["name"], "counts": counts, "votes": len(ballots), "members": team["members"],
                    "choice": winners[0] if len(winners) == 1 else None, "tie": len(winners) > 1})
    return out


def update_vote_clock():
    limite = GAME["voteDeadline"]
    if GAME["mode"] == "vote" and limite is not None and not GAME["voteClosed"] and not GAME["paused"] and time.time() >= limite:
        GAME["voteResults"] = tallies()
        GAME["voteClosed"] = True


def public_state():
    """Nunca envia os códigos de inscrição nem os votos individuais."""
    update_vote_clock()
    payload = {k: v for k, v in GAME.items() if k not in ("members", "votes", "buzzes")}
    payload["buzzes"] = GAME["buzzes"][:8]
    payload["teams"] = [{**t, "registered": sum(m["teamIndex"] == t["index"] for m in GAME["members"].values()),
                         "voted": sum(v["teamIndex"] == t["index"] for v in GAME["votes"].values())} for t in GAME["teams"]]
    now = GAME["pauseStarted"] if GAME["paused"] and GAME["pauseStarted"] else time.time()
    payload["timeRemainingSeconds"] = max(0, math.ceil(GAME["voteDeadline"] - now)) if GAME["voteDeadline"] is not None else None
    payload["serverTime"] = time.time()
    return payload


def normalize_teams(teams, mode):
    if not isinstance(teams, list) or not 1 <= len(teams) <= 4:
        return None
    clean = []
    for i, t in enumerate(teams):
        if not isinstance(t, dict) or t.get("index") != i:
            return None
        count = t.get("members", 1)
        if not inteiro(count) or not 1 <= count <= 40:
            return None
        clean.append({"index": i, "name": str(t.get("name", f"Equipe {i + 1}"))[:40], "avatar": str(t.get("avatar", ""))[:12],
                      "members": count if mode == "vote" else 1})
    return clean


def clean_question(q):
    if not isinstance(q, dict) or not isinstance(q.get("answers"), list) or len(q["answers"]) != 4:
        return None
    if any(not isinstance(x, str) or len(x) > 1500 for x in q["answers"]):
        return None
    words = [[str(w[0])[:30], str(w[1])[:90]] for w in (q.get("words") or [])[:14] if isinstance(w, list) and len(w) == 2]
    return {"prompt": str(q.get("prompt", ""))[:1500], "chat": str(q.get("chat", ""))[:1500], "answers": q["answers"], "words": words,
            "type": "boss" if q.get("type") == "boss" else "normal"}


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"          # reaproveita a conexão: 40 celulares não abrem 40 por segundo
    timeout = 30
    wbufsize = 64 * 1024                   # cabeçalho e corpo saem juntos...
    disable_nagle_algorithm = True         # ...e sem a espera que atrasava cada resposta

    def __init__(self, *args, **kwargs):
        super().__init__(*args, directory=str(ROOT), **kwargs)

    # ------------------------------------------------ quem está pedindo
    def professor(self):
        ip = self.client_address[0].replace("::ffff:", "")
        if ip in ("127.0.0.1", "::1") or ip == self.connection.getsockname()[0].replace("::ffff:", ""):
            return True
        for parte in self.headers.get("Cookie", "").split(";"):
            nome, _, valor = parte.strip().partition("=")
            if nome == "cc_professor" and hmac.compare_digest(valor.encode(), CHAVE.encode()):
                return True
        return False

    # ------------------------------------------------ respostas
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        self.send_header("X-Content-Type-Options", "nosniff")
        super().end_headers()

    def guess_type(self, path):
        return TIPOS.get(Path(str(path)).suffix.lower(), "application/octet-stream")

    def send_json(self, code, obj):
        data = json.dumps(obj, ensure_ascii=False).encode("utf-8")
        self.send_response(code)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)

    def redirect(self, destino, cookie=None):
        self.send_response(303)
        self.send_header("Location", destino)
        if cookie:
            self.send_header("Set-Cookie", cookie)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def read_json(self):
        try:
            n = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            n = -1
        if n < 0 or n > MAX_BYTES or self.headers.get("Transfer-Encoding"):
            self.close_connection = True
            return None
        corpo = self.rfile.read(n)
        # Só JSON declarado: impede que outro site aberto no computador do professor mande comandos.
        if self.headers.get_content_type() != "application/json":
            return None
        try:
            data = json.loads(corpo or b"{}")
        except ValueError:
            return None
        return data if isinstance(data, dict) else None

    # ------------------------------------------------ leitura
    def do_HEAD(self):
        self.send_response(405)
        self.send_header("Content-Length", "0")
        self.end_headers()

    def do_GET(self):
        url = urlsplit(self.path)
        path = unquote(url.path).replace("\\", "/")
        if path == "/api/state":
            with LOCK:
                payload = public_state()
            if self.professor():
                payload["address"] = f"http://{local_ip()}:{self.server.server_port}/"
            self.send_json(200, payload)
            return
        if path == "/central-pwa-nav.js":   # só existe no site; aqui responde vazio para não sujar o console
            self.send_response(200)
            self.send_header("Content-Type", TIPOS[".js"])
            self.send_header("Content-Length", "0")
            self.end_headers()
            return
        if path == "/api/questions":
            if not self.professor():
                self.send_json(403, {"error": "teacher_only"})
                return
            with LOCK:
                payload = read_questions()
            self.send_json(500 if "error" in payload else 200, payload)
            return
        chave = parse_qs(url.query).get("professor", [""])[0]
        if path == "/" and chave and hmac.compare_digest(chave.encode(), CHAVE.encode()):
            self.redirect("/", f"cc_professor={CHAVE}; Path=/; HttpOnly; SameSite=Strict")
            return
        if not self.professor():
            if path in ("/", "/index.html", "/c"):
                self.redirect("/buzzer.html")
                return
            if path not in ALUNO:
                self.send_json(404, {"error": "not_found"})
                return
        # Lista do que pode ser servido: questões do professor, este script e o zip ficam de fora em qualquer grafia.
        if path != "/" and (Path(path).suffix not in TIPOS or ":" in path or "/." in path):
            self.send_json(404, {"error": "not_found"})
            return
        try:
            super().do_GET()
        except (ConnectionError, TimeoutError):
            self.close_connection = True

    def list_directory(self, path):
        self.send_json(404, {"error": "not_found"})

    # ------------------------------------------------ comandos
    def do_POST(self):
        path = self.path.split("?", 1)[0]
        data = self.read_json()
        if data is None:
            self.send_json(400, {"error": "invalid_json"})
            return
        rota = {"/api/questions": self.post_questions, "/api/reset": self.post_reset, "/api/pause": self.post_pause,
                "/api/stop": self.post_stop, "/api/close-vote": self.post_close}.get(path)
        if rota:
            if not self.professor():
                self.send_json(403, {"error": "teacher_only"})
                return
        else:
            rota = {"/api/join": self.post_join, "/api/leave": self.post_leave, "/api/vote": self.post_vote, "/api/buzz": self.post_buzz}.get(path)
        if not rota:
            self.send_json(404, {"error": "not_found"})
            return
        with LOCK:
            code, payload = rota(data)
        self.send_json(code, payload)

    def post_questions(self, data):
        clean = validate_questions(data)
        if clean is None:
            return 400, {"error": "invalid_questions"}
        try:
            write_questions(clean)
        except OSError:
            return 500, {"error": "failed_to_save"}
        return 200, {"saved": True, "count": len(clean)}

    def post_reset(self, data):
        mode = data.get("mode", "projector")
        teams = normalize_teams(data.get("teams"), mode)
        round_id, limit, lobby = str(data.get("round", "")), data.get("timeLimitSeconds", 0), data.get("lobby") is True
        if mode not in ("projector", "vote"):
            return 400, {"error": "invalid_mode"}
        if teams is None or not 0 < len(round_id) <= 100:
            return 400, {"error": "invalid_teams_or_round"}
        if not inteiro(limit) or not (limit == 0 or 5 <= limit <= 600):
            return 400, {"error": "invalid_time_limit"}
        question = None
        if mode == "vote" and not lobby:
            question = clean_question(data.get("question"))
            if question is None:
                return 400, {"error": "invalid_question"}
        antes = [(t["index"], t["name"]) for t in GAME["teams"]]
        if GAME["mode"] != mode or antes != [(t["index"], t["name"]) for t in teams] or data.get("newGame") is True:
            GAME["members"] = {}
            GAME["gameId"] = secrets.token_urlsafe(8)
        contando = mode == "vote" and limit and not lobby
        GAME.update({"round": round_id, "teams": teams, "mode": mode, "lobby": lobby, "question": question, "winner": None, "buzzes": [],
                     "votes": {}, "voteClosed": False, "voteResults": None, "paused": False, "startedAt": time.time(), "pauseStarted": None,
                     "timeLimitSeconds": limit if contando else 0, "voteDeadline": time.time() + limit if contando else None})
        return 200, public_state()

    def post_pause(self, data):
        if not GAME["round"] or data.get("round") != GAME["round"]:
            return 409, {"error": "stale_round"}
        update_vote_clock()
        pausar = bool(data.get("paused", False))
        if pausar and not GAME["paused"]:
            GAME["pauseStarted"] = time.time()
        elif not pausar and GAME["paused"]:
            if GAME["voteDeadline"] is not None and GAME["pauseStarted"] is not None:
                GAME["voteDeadline"] += time.time() - GAME["pauseStarted"]
            GAME["pauseStarted"] = None
        GAME["paused"] = pausar
        return 200, {"paused": pausar, "round": GAME["round"]}

    def post_stop(self, data):
        # O encerramento de uma partida antiga pode chegar depois da abertura da nova.
        if "round" in data and data["round"] != GAME["round"]:
            return 409, {"error": "stale_round"}
        GAME.update({"round": "", "question": None, "lobby": False, "voteClosed": True, "voteResults": None, "votes": {}, "winner": None,
                     "paused": False, "voteDeadline": None, "pauseStarted": None, "timeLimitSeconds": 0, "teams": [], "members": {}})
        return 200, {"stopped": True}

    def post_close(self, data):
        if GAME["mode"] != "vote" or not GAME["round"] or data.get("round") != GAME["round"]:
            return 409, {"error": "stale_round"}
        if GAME["paused"]:
            return 409, {"error": "paused"}
        update_vote_clock()
        if not GAME["voteClosed"]:
            GAME["voteResults"] = tallies()
            GAME["voteClosed"] = True
        return 200, {"closed": True, "round": GAME["round"], "results": GAME["voteResults"]}

    def post_join(self, data):
        token, index = str(data.get("token") or ""), data.get("teamIndex")
        name = str(data.get("nickname") or "").strip()[:30] or "Aluno"
        team = next((t for t in GAME["teams"] if inteiro(index) and t["index"] == index), None)
        if GAME["mode"] != "vote" or team is None:
            return 409, {"error": "not_in_vote_mode"}
        atual = GAME["members"].get(token)
        if token in GAME["votes"] and atual and atual["teamIndex"] != index:
            return 409, {"error": "already_voted"}
        if sum(m["teamIndex"] == index for t, m in GAME["members"].items() if t != token) >= team["members"]:
            return 409, {"error": "team_full"}
        if not atual:
            token = secrets.token_urlsafe(24)
        GAME["members"][token] = {"teamIndex": index, "nickname": name}
        return 200, {"joined": True, "token": token, "teamIndex": index}

    def post_leave(self, data):
        token = str(data.get("token") or "")
        if token in GAME["votes"]:
            return 409, {"error": "already_voted"}
        GAME["members"].pop(token, None)
        return 200, {"left": True}

    def post_vote(self, data):
        token, choice = str(data.get("token") or ""), data.get("choice")
        if GAME["mode"] != "vote" or GAME["lobby"] or not GAME["round"] or data.get("round") != GAME["round"]:
            return 409, {"error": "stale_round"}
        update_vote_clock()
        if GAME["voteClosed"]:
            return 409, {"error": "vote_closed"}
        if GAME["paused"]:
            return 409, {"error": "paused"}
        member = GAME["members"].get(token)
        if member is None:
            return 403, {"error": "not_registered"}
        if not inteiro(choice) or choice not in range(4):
            return 400, {"error": "invalid_choice"}
        if token in GAME["votes"]:
            return 409, {"error": "already_voted"}
        GAME["votes"][token] = {"teamIndex": member["teamIndex"], "choice": choice}
        return 200, {"accepted": True, "round": GAME["round"]}

    def post_buzz(self, data):
        if GAME["mode"] == "vote":
            return 409, {"error": "use_vote_endpoint"}
        index = data.get("teamIndex")
        team = next((t for t in GAME["teams"] if inteiro(index) and t["index"] == index), None)
        if not GAME["round"] or team is None:
            return 400, {"accepted": False, "reason": "invalid_round_or_team"}
        if GAME["paused"] or GAME["lobby"]:
            return 200, {"accepted": False, "reason": "paused", "round": GAME["round"]}
        now = time.time()
        buzz = {"teamIndex": index, "teamName": team["name"], "avatar": team["avatar"], "nickname": str(data.get("nickname") or "")[:30],
                "ms": round((now - GAME["startedAt"]) * 1000), "at": now}
        if len(GAME["buzzes"]) < 200:
            GAME["buzzes"].append(buzz)
        primeiro = GAME["winner"] is None
        if primeiro:
            GAME["winner"] = buzz
        return 200, {"accepted": primeiro, "winner": GAME["winner"], "round": GAME["round"]}

    def log_message(self, fmt, *args):
        pass                               # terminal da sala fica limpo


class Servidor(ThreadingHTTPServer):
    request_queue_size = 1024              # o padrão (5) recusava celulares quando a turma entrava junta
    daemon_threads = True
    allow_reuse_address = os.name != "nt"  # no Windows, reutilizar deixaria dois servidores na mesma porta

    def handle_error(self, request, client_address):
        if not isinstance(sys.exc_info()[1], (ConnectionError, TimeoutError)):
            super().handle_error(request, client_address)


def local_ip():
    try:
        with socket.socket(socket.AF_INET, socket.SOCK_DGRAM) as s:
            s.connect(("192.0.2.1", 80))   # endereço de documentação: nada é enviado, só descobre a placa de rede
            return s.getsockname()[0]
    except OSError:
        try:
            return socket.gethostbyname(socket.gethostname())
        except OSError:
            return "127.0.0.1"


def main():
    args = sys.argv[1:]
    porta = int(args[args.index("--porta") + 1]) if "--porta" in args else PORT
    try:
        servidor = Servidor(("127.0.0.1" if "--so-aqui" in args else "0.0.0.0", porta), Handler)
    except OSError:
        print(f"\n  A porta {porta} já está em uso.\n  O CHAT CHAOS provavelmente já está aberto em outra janela: feche-a e tente de novo.\n")
        return 1
    ip, linha = local_ip(), "=" * 64
    print(f"\n{linha}\n  CHAT CHAOS · SERVIDOR DA SALA\n{linha}")
    print(f"  Alunos (mesmo Wi-Fi):          http://{ip}:{porta}/")
    print(f"  Professor, neste computador:   http://localhost:{porta}/")
    print(f"  Professor, em outro aparelho:  http://{ip}:{porta}/?professor={CHAVE}")
    print(f"  Deixe esta janela aberta durante a aula. Para encerrar: Ctrl+C\n{linha}\n", flush=True)
    if "--sem-abrir" not in args:
        threading.Timer(.6, webbrowser.open, (f"http://localhost:{porta}/",)).start()
    try:
        servidor.serve_forever()
    except KeyboardInterrupt:
        print("\n  Servidor encerrado.")
    return 0


if __name__ == "__main__":
    os.chdir(ROOT)
    sys.exit(main())
