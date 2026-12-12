# MCP do Traciono — somente leitura

Servidor MCP (Model Context Protocol) externo para os agentes OpenBot **lerem**
o CRM Traciono de forma controlada, sem abrir o app e **sem mudar nada no
Traciono**. Fase 1: somente leitura, isolamento por RLS + filtro explícito de
`workspace_id` em toda consulta. Sem envio de WhatsApp, sem escrita, sem
tabelas de segredo (`evolution_connections`, `audit_log`, tokens etc. nunca
expostas).

Desenho original: Ana (governança) e Leo (dev) — ver `docs/fase-0-auditoria.md`.
Servidor implementado em 11/12/2026 a partir do plano de continuação.

## Estado atual (11/12/2026)

- ✅ Servidor MCP de verdade: `@modelcontextprotocol/sdk`, transporte
  Streamable HTTP, `POST /mcp`, `GET /health`, Bearer obrigatório, rate limit.
- ✅ **20 ferramentas de leitura** (não 24): `health`, `whoami`,
  `list_workspaces`, `search_contacts`, `get_contact`, `list_pipelines`,
  `list_deals`, `get_deal`, `list_conversations`, `get_conversation`,
  `search_messages`, `list_tasks`, `list_appointments`, `list_products`,
  `list_plans`, `get_subscription`, `search_knowledge`, `team_metrics`,
  `campaign_stats`, `list_agents`.
- ✅ Schema validado contra os tipos gerados do banco real
  (`src/database.types.ts`, copiado de `nip3000/traciono`
  `src/integrations/supabase/types.ts`); `tsc --noEmit` limpo com cliente
  Supabase tipado. `set_workspace_context` não existe no banco — removido.
- ✅ RLS conferida com a chave pública: leitura anônima retorna `[]` em todas
  as tabelas usadas.
- ✅ Conta de serviço `parzia25+mcp@gmail.com` com senha criada (era só
  login Google; reset via API do Supabase — ver
  `docs/status-2026-12-11.md`), login testado, enxerga 1 workspace.
  Senha e Bearer só em arquivos privados locais (600), nunca no repo.
- ✅ Teste local com env real: `/health` ok, 401 sem token, `tools/list`
  com 20 tools, `health` com `database: connected`.
- ⏳ Deploy na VPS pelo terminal da Hostinger + DNS
  (`mcp-traciono.parziasoft.com.br`, registro A na UOL) e registro no
  OpenBot. Passo a passo em `deploy-vps/PASSO-A-PASSO.md`.
- 📄 Estado completo do dia: `docs/status-2026-12-11.md`.

## Como rodar

```bash
cp .env.example .env   # preencher valores reais (cofre), nunca commitar
npm ci
npm run build
npm start              # POST /mcp, GET /health, porta $PORT (8787)
```

Variáveis: `MCP_BEARER_TOKEN` (token próprio de quem chama o MCP),
`SUPABASE_URL`, `SUPABASE_ANON_KEY` (chave pública/publishable do projeto
`nwwcrxdprxiyyfseodjw`), `TRACIONO_SERVICE_EMAIL`,
`TRACIONO_SERVICE_PASSWORD`, `TRACIONO_WORKSPACE_ID` (padrão; tools aceitam
`workspace_id` explícito).

## Deploy (VPS, atrás do Caddy existente)

```bash
docker compose up -d --build
```

O compose expõe só `127.0.0.1:8787`; o Caddy faz o HTTPS:

```
mcp-traciono.parziasoft.com.br {
    reverse_proxy 127.0.0.1:8787
}
```

Depois: registrar no OpenBot (`openbot.save_mcp_server`) com a URL + Bearer.

## Segurança

- Segredo só em env/cofre. A chave hardcoded do esqueleto inicial foi removida.
- Conta de serviço com menor privilégio; revogar = remover do workspace e
  trocar a senha. Rotacionar o Bearer = trocar `MCP_BEARER_TOKEN` e reiniciar.
- Logs só com nome da tool, duração e ok/erro — sem PII, sem payload.
- `get_subscription` não devolve CNPJ/telefone/IDs Stripe; `list_agents` não
  devolve instruções internas dos agentes.
- Furo conhecido (fora deste repo): `evolution_connections.api_key` legível
  por qualquer membro do workspace — tratar em PR separado no Traciono.

## Próximas fases

- Fase 2: escritas controladas (`create_contact`, `update_contact`,
  `create_deal`, `move_deal_pipeline`) com `dry_run` + confirmação, sem delete.
- Fase 3: métricas agregadas via rota aditiva `/api/mcp/v1/*` no Traciono.
- `search_knowledge` hoje é busca textual; busca semântica exige gerar o
  embedding da query com o mesmo modelo do app (RPC `match_knowledge`).
