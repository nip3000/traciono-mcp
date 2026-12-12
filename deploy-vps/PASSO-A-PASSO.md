# Deploy MCP Traciono na VPS — passo manual restante

SSH de saída da VM da Sexta-feira segue bloqueado (proxy reseta), então a
subida é pelo terminal web da Hostinger (hPanel > VPS srv2257629 > Terminal).

## Arquivos prontos (na VM da Sexta-feira)
- `~/workspace/traciono-mcp/deploy-vps/traciono-mcp.tar.gz` — código (35 KB)
- `~/workspace/private/traciono-mcp.env` — .env final preenchido (600, com segredos)
- `~/workspace/private/traciono-mcp-bearer.txt` — Bearer dos agentes (600)
- `deploy-vps/subir-na-vps.sh` e `deploy-vps/Caddyfile.bloco`

## No terminal da Hostinger
1. Subir os arquivos `traciono-mcp.tar.gz` e o `.env` para a VPS
   (upload pelo gerenciador de arquivos do hPanel, ou colar via terminal).
2. Rodar:
   mkdir -p /opt/traciono-mcp && tar -xzf traciono-mcp.tar.gz -C /opt
   cp .env /opt/traciono-mcp/.env && chmod 600 /opt/traciono-mcp/.env
   cd /opt/traciono-mcp && docker compose up -d --build
   curl -s http://127.0.0.1:8787/health
3. Caddy (sem derrubar Evolution/n8n): localizar o Caddyfile em uso,
   backup `cp Caddyfile Caddyfile.bak-$(date +%F)`, acrescentar o bloco de
   `Caddyfile.bloco`, validar `caddy validate` e recarregar
   (`docker exec <container-caddy> caddy reload --config /etc/caddy/Caddyfile`
   ou restart só do container do Caddy).

## DNS (Natan, painel UOL)
- Tipo: A | Nome: mcp-traciono | Destino: 189.12.116.146 | TTL: padrão/3600
- Resultado: mcp-traciono.parziasoft.com.br -> VPS; Caddy emite o HTTPS sozinho.

## Depois do DNS propagar
- Testar https://mcp-traciono.parziasoft.com.br/health
- Registrar no OpenBot: URL https://mcp-traciono.parziasoft.com.br/mcp
  + header Authorization: Bearer <token de traciono-mcp-bearer.txt>

## OAuth (não faz parte desta subida)
O servidor já publica a descoberta OAuth e aceita JWT de usuário, mas o
projeto Supabase **não** deve ser alterado neste passo. Checklist (ligar o
servidor OAuth, tela de consentimento no app, registro dinâmico, Caddy com
`X-Forwarded-For` sobrescrito, `MCP_PUBLIC_URL`) em
`docs/status-2026-12-12.md`. Sem isso o Muse não completa o login; o Bearer
do OpenBot continua válido.
