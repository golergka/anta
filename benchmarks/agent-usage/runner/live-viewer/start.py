"""Serve Inspect View behind the private Space's authenticated edge."""

import os
import re
import subprocess
import sys


def main():
    host = os.environ["SPACE_HOST"]
    log_dir = os.environ["ANTA_HF_LIVE_LOG_DIR"]
    if not re.fullmatch(r"[a-z0-9-]+\.hf\.space", host):
        raise ValueError("Invalid SPACE_HOST")
    if not log_dir.startswith("hf://buckets/"):
        raise ValueError("ANTA_HF_LIVE_LOG_DIR must be a Hugging Face bucket path")
    if not os.environ.get("HF_TOKEN"):
        raise ValueError("HF_TOKEN must have read access to the private bucket")

    # The Space edge authenticates users. Inspect accepts only this origin and
    # keeps its directory access policy because it binds to loopback.
    config = f"""
worker_processes 1;
events {{ worker_connections 1024; }}
http {{
    server {{
        listen 7860;
        server_name _;
        location / {{
            proxy_pass http://127.0.0.1:7575;
            proxy_http_version 1.1;
            proxy_set_header Host {host};
            proxy_set_header X-Forwarded-Proto https;
            proxy_set_header Authorization "";
            proxy_set_header Upgrade $http_upgrade;
            proxy_set_header Connection $connection_upgrade;
            proxy_read_timeout 3600s;
            proxy_buffering off;
        }}
    }}
    map $http_upgrade $connection_upgrade {{ default upgrade; '' close; }}
}}
"""
    with open("/tmp/anta-viewer-nginx.conf", "w", encoding="utf-8") as file:
        file.write(config)
    viewer = subprocess.Popen([
        "inspect", "view", "--host", "127.0.0.1", "--port", "7575",
        "--trusted-origin", f"https://{host}", "--log-dir", log_dir,
        "--recursive", "--no-trust-content",
    ])
    nginx = subprocess.Popen(["nginx", "-c", "/tmp/anta-viewer-nginx.conf", "-g", "daemon off;"])
    try:
        while viewer.poll() is None and nginx.poll() is None:
            import time
            time.sleep(1)
    finally:
        for process in (viewer, nginx):
            if process.poll() is None:
                process.terminate()
                process.wait(timeout=10)
    sys.exit(viewer.returncode or nginx.returncode or 1)


if __name__ == "__main__":
    main()
