"""Serve the game locally, including its parallel ES module requests."""

import argparse
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path


class GameServer(ThreadingHTTPServer):
    request_queue_size = 128


class Handler(SimpleHTTPRequestHandler):
    protocol_version = "HTTP/1.1"

    def end_headers(self):
        path = self.path.partition("?")[0]
        if path.endswith(("/", ".html", ".css", ".js")):
            self.send_header("Cache-Control", "no-store")
        super().end_headers()


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("port", type=int, nargs="?", default=5174)
    args = parser.parse_args()
    root = Path(__file__).resolve().parents[1]
    with GameServer(("127.0.0.1", args.port), partial(Handler, directory=root)) as server:
        print(f"Backrooms em http://127.0.0.1:{args.port}", flush=True)
        try:
            server.serve_forever()
        except KeyboardInterrupt:
            pass
