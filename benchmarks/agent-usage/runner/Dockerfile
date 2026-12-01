FROM node:24.15.0-bookworm-slim AS node
FROM python:3.12-slim-bookworm
ENV PYTHONDONTWRITEBYTECODE=1 HOME=/home/agent CODEX_HOME=/home/agent/.codex
COPY --from=node /usr/local/bin/node /usr/local/bin/node
COPY --from=node /usr/local/lib/node_modules/npm /usr/local/lib/node_modules/npm
RUN useradd --uid 10001 --create-home agent \
    && install -d -o agent -g agent -m 0700 /home/agent/.codex \
    && install -d -o agent -g agent /egress \
    && ln -s ../lib/node_modules/npm/bin/npm-cli.js /usr/local/bin/npm \
    && apt-get update \
    && apt-get install -y --no-install-recommends chromium-headless-shell fonts-liberation git ripgrep \
    && rm -rf /var/lib/apt/lists/* \
    && npm install --cache /tmp/anta-npm -g --no-audit --no-fund @openai/codex@0.144.1 \
    && npm install --cache /tmp/anta-npm --prefix /opt/benchmark --no-audit --no-fund playwright-core@1.63.0 pngjs@7.0.0 \
    && rm -rf /tmp/anta-npm
COPY bridge.py proxy.py /opt/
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
