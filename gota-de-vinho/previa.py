"""Prévia restrita à pasta do projeto, com a mesma rota do Pages."""
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from urllib.parse import urlsplit

ROOT = Path(__file__).resolve().parent
PREFIX = '/gota-de-vinho/'

class Preview(SimpleHTTPRequestHandler):
    def send_head(self):
        path = urlsplit(self.path).path
        if path in ('/', PREFIX[:-1]):
            self.send_response(302)
            self.send_header('Location', PREFIX)
            self.end_headers()
            return None
        if not path.startswith(PREFIX):
            self.send_error(404)
            return None
        self.path = self.path[len(PREFIX)-1:]
        return super().send_head()

    def end_headers(self):
        self.send_header('Cache-Control', 'no-cache')
        super().end_headers()

class Server(ThreadingHTTPServer):
    # A fila padrão de 5 conexões derruba parte dos módulos e das falas no carregamento.
    request_queue_size = 128

if __name__ == '__main__':
    from functools import partial
    with Server(('127.0.0.1', 8768), partial(Preview, directory=str(ROOT))) as server:
        print(f'http://127.0.0.1:8768{PREFIX}',flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
