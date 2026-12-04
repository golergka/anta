FROM node:24.15.0-bookworm-slim
ENV PYTHONDONTWRITEBYTECODE=1 HOME=/home/agent CODEX_HOME=/home/agent/.codex
RUN useradd --uid 10001 --create-home agent \
    && install -d -o agent -g agent -m 0700 /home/agent/.codex \
    && install -d -o agent -g agent /egress \
    && apt-get update \
    && apt-get install -y --no-install-recommends ca-certificates curl chromium-headless-shell fonts-liberation git python-is-python3 ripgrep \
    && rm -rf /var/lib/apt/lists/* \
    && npm install --cache /tmp/anta-npm -g --no-audit --no-fund @openai/codex@0.144.1 pnpm@10.11.1 bun@1.2.21 \
    && npm install --cache /tmp/anta-npm --prefix /opt/benchmark --no-audit --no-fund playwright-core@1.63.0 pngjs@7.0.0 acorn@8.18.0 \
    && rm -rf /tmp/anta-npm
COPY bridge.py proxy.py install_registry.py /opt/
WORKDIR /workspace
COPY starter/package*.json ./
RUN npm ci --cache /tmp/anta-npm --no-audit --no-fund \
    && rm -rf /tmp/anta-npm \
    && mkdir -p node_modules/@antadesign/anta /opt/anta-source \
    && chmod -R a-w node_modules
COPY starter/index.html starter/tsconfig.json starter/vite.config.mjs ./
COPY starter/src ./src
RUN chmod 1777 /workspace && chown -R agent:agent /workspace/src \
    && chown agent:agent /workspace/index.html /workspace/tsconfig.json /workspace/vite.config.mjs /workspace/package*.json
USER agent
ENTRYPOINT ["python", "/opt/bridge.py"]
