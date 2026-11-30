"""Allow the Codex controller to use ChatGPT HTTPS and WebSockets."""

import socket
import socketserver
from http.server import BaseHTTPRequestHandler

from bridge import relay

ALLOWED = {"chatgpt.com:443", "auth.openai.com:443"}


class Proxy(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def do_CONNECT(self):
        if self.path not in ALLOWED:
            self.send_error(403)
            return
        try:
            upstream = socket.create_connection(
                (self.path.split(":")[0], 443), timeout=10
            )
        except OSError:
            self.send_error(502)
            return
        with upstream:
            upstream.settimeout(None)
            self.send_response_only(200, "Connection established")
            self.end_headers()
            try:
                relay(self.connection, upstream)
            except OSError:
                pass


if __name__ == "__main__":
    with socketserver.ThreadingUnixStreamServer("/egress/proxy.sock", Proxy) as server:
        server.serve_forever()
