"""Serve the evaluated Anta tarball and read-only public npm downloads."""

import base64
import hashlib
import json
import shutil
import socket
import socketserver
import sys
from http.server import BaseHTTPRequestHandler
from pathlib import Path
from threading import Thread
from urllib.error import HTTPError, URLError
from urllib.parse import unquote, urlsplit
from urllib.request import ProxyHandler, Request, build_opener

from bridge import relay

REGISTRY = "https://registry.npmjs.org"
LOCAL_REGISTRY = "http://127.0.0.1:4873"
NAME = "@antadesign/anta"
TARBALL = f"/{NAME}/-/anta.tgz"
# Keep public repositories, search caches, and the documentation site outside
# this list. The benchmark itself is readable from a public GitHub branch.
DOCUMENTATION_HOSTS = {
    "bun.com", "developer.mozilla.org", "docs.npmjs.com", "nextjs.org",
    "nodejs.org", "pnpm.io", "preactjs.com", "react.dev", "vite.dev", "www.typescriptlang.org",
}


class Handler(BaseHTTPRequestHandler):
    def log_message(self, format, *args):
        pass

    def send_body(self, data, content_type):
        self.send_response(200)
        self.send_header("Content-Type", content_type)
        self.send_header("Content-Length", str(len(data)))
        self.end_headers()
        self.wfile.write(data)


class DocumentationProxy(Handler):
    def do_CONNECT(self):
        host, _, port = self.path.lower().rpartition(":")
        if port != "443" or host not in DOCUMENTATION_HOSTS:
            self.send_error(403)
            return
        try:
            upstream = socket.create_connection((host, 443), timeout=10)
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


class Registry(Handler):
    def do_GET(self):
        path = unquote(urlsplit(self.path).path)
        if path == f"/{NAME}" or path == f"/{NAME}/{self.server.version}":
            data = self.server.packument if path == f"/{NAME}" else self.server.manifest
            self.send_body(json.dumps(data).encode(), "application/json")
        elif path == TARBALL:
            self.send_body(self.server.tarball, "application/octet-stream")
        elif path.startswith("/@antadesign/") or path.startswith("/-/"):
            self.send_error(404)
        elif self.path.startswith("/") and not self.path.startswith("//"):
            self.forward_public()
        else:
            self.send_error(400)

    def forward_public(self):
        # Forward only registry reads, with no caller headers or credentials.
        request = Request(REGISTRY + self.path, headers={"Accept": "application/json"})
        try:
            response = build_opener(ProxyHandler({})).open(request, timeout=30)
        except HTTPError as error:
            self.send_error(error.code)
            return
        except URLError:
            self.send_error(502)
            return
        with response:
            content_type = response.headers.get_content_type()
            if content_type == "application/json":
                self.send_body(response.read().replace(REGISTRY.encode(), LOCAL_REGISTRY.encode()), content_type)
            else:
                self.send_response(200)
                self.send_header("Content-Type", content_type)
                if length := response.headers.get("Content-Length"):
                    self.send_header("Content-Length", length)
                self.end_headers()
                shutil.copyfileobj(response, self.wfile)


class UnixHTTPServer(socketserver.ThreadingUnixStreamServer):
    daemon_threads = True

    def get_request(self):
        connection, _ = super().get_request()
        return connection, ("127.0.0.1", 0)


def serve(artifact):
    tarball = (artifact / "starter" / ".anta.tgz").read_bytes()
    manifest = json.loads((artifact / "package" / "package.json").read_text())
    version = manifest["version"]
    sha1 = hashlib.sha1(tarball).hexdigest()
    integrity = base64.b64encode(hashlib.sha512(tarball).digest()).decode()
    manifest["dist"] = {
        "tarball": LOCAL_REGISTRY + TARBALL, "shasum": sha1, "integrity": f"sha512-{integrity}",
    }
    with (
        UnixHTTPServer("/egress/web.sock", DocumentationProxy) as web,
        UnixHTTPServer("/egress/registry.sock", Registry) as registry,
    ):
        registry.tarball = tarball
        registry.manifest = manifest
        registry.version = version
        registry.packument = {"name": NAME, "dist-tags": {"latest": version}, "versions": {version: manifest}}
        Thread(target=web.serve_forever, daemon=True).start()
        registry.serve_forever()


if __name__ == "__main__":
    serve(Path(sys.argv[1]))
