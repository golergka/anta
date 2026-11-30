"""Carry a private executor WebSocket over Docker exec streams."""

import os
import select
import socket
import socketserver
import sys
from threading import Thread


def relay(first, second):
    destinations = {first: second, second: first}
    while destinations:
        ready, _, _ = select.select(list(destinations), [], [])
        for source in ready:
            target = destinations[source]
            data = source.recv(65536)
            if data:
                target.sendall(data)
            else:
                target.shutdown(socket.SHUT_WR)
                del destinations[source]


def forward(peer):
    def send():
        try:
            while data := sys.stdin.buffer.read1(65536):
                peer.sendall(data)
            peer.shutdown(socket.SHUT_WR)
        except OSError:
            pass

    Thread(target=send, daemon=True).start()
    while data := peer.recv(65536):
        sys.stdout.buffer.write(data)
        sys.stdout.buffer.flush()


def listener():
    with socket.create_server(("127.0.0.1", 0)) as server:
        print(server.getsockname()[1], flush=True)
        ready, _, _ = select.select([server, sys.stdin.buffer], [], [], 30)
        if server in ready:
            with server.accept()[0] as peer:
                forward(peer)


class ProxyConnection(socketserver.BaseRequestHandler):
    def handle(self):
        with socket.socket(socket.AF_UNIX) as proxy:
            proxy.connect("/egress/proxy.sock")
            try:
                relay(self.request, proxy)
            except OSError:
                pass


if __name__ == "__main__":
    mode = sys.argv[1] if len(sys.argv) > 1 else "serve"
    if mode == "serve":
        os.execvp("codex", ["codex", "exec-server", "--listen", "ws://127.0.0.1:8765"])
    elif mode == "listen":
        listener()
    elif mode == "proxy":
        with socketserver.ThreadingTCPServer(
            ("127.0.0.1", 3128), ProxyConnection
        ) as server:
            server.serve_forever()
    else:
        with socket.create_connection(("127.0.0.1", 8765), timeout=2) as peer:
            if mode == "forward":
                peer.settimeout(None)
                forward(peer)
