#!/usr/bin/env bash
# Subida do MCP do Traciono na VPS srv2257629 (terminal web da Hostinger).
# Pre-requisitos no diretorio atual: traciono-mcp.tar.gz e .env (copiado de
# ~/workspace/private/traciono-mcp.env da VM da Sexta-feira).
set -euo pipefail
mkdir -p /opt/traciono-mcp
tar -xzf traciono-mcp.tar.gz -C /opt
cp .env /opt/traciono-mcp/.env
chmod 600 /opt/traciono-mcp/.env
cd /opt/traciono-mcp
docker compose up -d --build
sleep 3
curl -s http://127.0.0.1:8787/health; echo
echo "OK: MCP no ar em 127.0.0.1:8787. Falta o bloco do Caddy + DNS."
