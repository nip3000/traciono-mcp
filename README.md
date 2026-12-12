> **Produção:** o MCP que os clientes usam fica dentro do app Traciono, em https://traciono.com.br/api/mcp, com chave pessoal gerada no próprio app. A documentação está no repositório principal do Traciono. Este repositório permanece como referência e plano B. O texto abaixo descreve o desenho original de servidor separado.

# MCP do Traciono — somente leitura

Servidor MCP (Model Context Protocol) externo para os agentes **lerem** o CRM
Traciono de forma controlada, sem abrir o app e **sem mudar nada no Traciono**.
Somente leitura. Sem envio de WhatsApp, sem escrita, sem tabelas de segredo
(`evolution_connections`, `audit_log`, tokens etc. nunca expostas).

Desenho original: Ana (governança) e Leo (dev) — ver `docs/fase-0-auditoria.md`.
OAuth 2.1 em 12/12/2026. Estado do dia: `docs/status-2026-12-12.md`.

## Estado atual (12/12/2026)

- ✅ Servidor MCP: `@modelcontextprotocol/sdk`, Streamable HTTP stateless,
  `POST /mcp`, `GET /health`, `GET /mcp` (informação, ou 405 se o cliente pede
  só SSE).
- ✅ **20 ferramentas de leitura**, todas com `readOnlyHint`.
- ✅ Dois modos de autenticação:
  - **OAuth 2.1** — JWT do Supabase Auth da pessoa. A consulta roda com esse
    JWT (RLS) e só nos workspaces de que ela é membro.
  - **`MCP_BEARER_TOKEN`** — segredo estático, fallback para o OpenBot. A
    consulta continua na conta de serviço.
- ✅ Descoberta para Muse / Claude / ChatGPT: protected resource metadata,
  metadados do authorization server e OpenID, `WWW-Authenticate` no 401.
  O issuer anunciado é o Auth canônico, não um proxy.
- ⏳ O Supabase de produção **ainda não** tem o servidor OAuth ligado, nem a
  tela de consentimento no app. Sem isso o Muse descobre o servidor mas não
  termina o login. Checklist abaixo — nada disso foi aplicado.
- ⏳ Deploy na VPS (Hostinger, Caddy, `mcp-traciono.parziasoft.com.br`) segue
  pendente. Passo a passo em `deploy-vps/PASSO-A-PASSO.md`.

## Fluxo de autenticação

1. O cliente chama `POST /mcp` sem credencial.
2. Recebe `401` com
   `WWW-Authenticate: Bearer error="invalid_token", resource_metadata="<MCP_PUBLIC_URL>/.well-known/oauth-protected-resource/mcp"`.
3. Lê o protected resource metadata (também em
   `/.well-known/oauth-protected-resource`, sem o sufixo).
   `authorization_servers` é `https://nwwcrxdprxiyyfseodjw.supabase.co/auth/v1`.
4. Lê o metadata do Auth. Se o cliente olhar estes caminhos **neste** host
   (`/.well-known/oauth-authorization-server` e `/.well-known/openid-configuration`,
   com e sem `/auth/v1`), recebe JSON válido: o documento do Supabase quando o
   issuer confere, ou um documento local com os mesmos endpoints. Nunca 500.
5. Registro dinâmico, autorização e consentimento acontecem no Supabase e na
   tela do app Traciono (ainda não configurados — ver checklist).
6. O cliente manda `Authorization: Bearer <access token>`. O servidor recusa
   issuer errado, `service_role`, `anon`, `alg: none` e token expirado, e
   confirma a assinatura com `auth.getUser` neste projeto. As queries usam
   esse JWT.
7. Quem manda o `MCP_BEARER_TOKEN` (comparado antes, em tempo constante) segue
   na conta de serviço. O valor não é enviado ao Auth.

`Accept: application/json` basta: a resposta do POST é JSON. SSE só quando o
cliente pede exclusivamente `text/event-stream`.

## Por que o OAuth não usa a conta de serviço

O JWT é de uma pessoa. Consultar com a conta de serviço faria essa pessoa ver
o workspace configurado em `TRACIONO_WORKSPACE_ID` (o da Parziasoft, se for o
padrão), inclusive dados de outro cliente. Em vez disso:

- o PostgREST recebe o JWT dela e a RLS (`is_workspace_member`) se aplica;
- antes de cada consulta filtrada, o servidor carrega os workspaces visíveis
  nessa sessão e recusa `workspace_id` fora da lista, sem executar a query;
- com um único workspace, é esse que vale — não o padrão da conta de serviço;
- com vários, `workspace_id` é obrigatório;
- no Bearer estático, o padrão só entra se a conta de serviço for membro.

O access token do OAuth do Supabase, nesta fase, tem os privilégios do
usuário, não um escopo reduzido a leitura. Este processo não expõe escrita. O
token não é logado. A tela de consentimento precisa dizer isso.

O teste automático negativo está em `src/server.http.test.ts` e
`src/workspace-access.test.ts`. O teste manual, com dois workspaces reais,
está em `docs/status-2026-12-12.md`.

## Como rodar

```bash
cp .env.example .env   # preencher valores reais (cofre), nunca commitar
npm ci
npm test
npm run build
npm start              # POST /mcp, GET /health, porta $PORT (8787)
```

Variáveis obrigatórias: `MCP_BEARER_TOKEN`, `SUPABASE_URL`,
`SUPABASE_ANON_KEY`, `TRACIONO_SERVICE_EMAIL`, `TRACIONO_SERVICE_PASSWORD`.
`TRACIONO_WORKSPACE_ID` é o padrão **só** da conta de serviço.
`MCP_PUBLIC_URL` (padrão `https://mcp-traciono.parziasoft.com.br`) entra no
`resource_metadata`. `SUPABASE_AUTH_ISSUER` é opcional quando `SUPABASE_URL`
já é `https://<ref>.supabase.co`. Opcionais: `MCP_MAX_BODY_BYTES` (1 MiB),
`MCP_RATE_LIMIT_PER_MINUTE` (120), `TRUST_PROXY_PRIVATE` (true),
`TRUSTED_PROXIES`.

## Deploy (VPS, atrás do Caddy existente)

```bash
docker compose up -d --build
```

O compose publica só `127.0.0.1:8787`. O bloco do Caddy está em
`deploy-vps/Caddyfile.bloco`: o `header_up` sobrescreve o `X-Forwarded-For`
do cliente, e o rate limit só confia nesse cabeçalho se o peer for o proxy.

O OpenBot continua com URL + Bearer. O Muse usa a mesma URL, sem Bearer.

## Checklist — o dono aprova; nada disto foi feito

Detalhe e a ordem em `docs/status-2026-12-12.md`. Resumo:

1. Confirmar o Site URL do Auth (o registro de 11/12 aponta
   `https://traciono.lovable.app`). Não trocar o Site URL por causa do MCP.
2. Publicar `/oauth/consent` no app Traciono (outro repositório):
   `getAuthorizationDetails`, mostrar cliente, redirect URI e escopos,
   `approveAuthorization` / `denyAuthorization`. Texto: leitura do CRM dos
   workspaces desta conta; este MCP não grava; o token é a sessão do usuário.
3. Authentication → OAuth Server: habilitar OAuth 2.1 no projeto
   `nwwcrxdprxiyyfseodjw`.
4. Authorization Path: `/oauth/consent` (só com a página no ar).
5. JWT Keys: ID token `openid` exige chave assimétrica (ES256/RS256). Conferir
   a chave atual antes de rotacionar. Não apagar o segredo HS256 no escuro.
6. Registro dinâmico de cliente só depois da tela. Qualquer um pode registrar
   um cliente; a pessoa precisa aprovar; revisar os clientes no painel. Não
   há curinga de redirect — conferir o host da primeira redirect URI do Muse,
   Claude ou ChatGPT em vez de inventá-la.
7. Se o login usar `redirectTo`, autorizar a URL da tela de consentimento na
   lista de Redirect URLs do app (é outra lista, separada da redirect URI do
   cliente OAuth).
8. Não mudar o issuer `https://nwwcrxdprxiyyfseodjw.supabase.co/auth/v1` e
   não colocar `service_role` neste servidor.
9. No deploy (quando for a hora): `MCP_PUBLIC_URL` e o bloco Caddy acima.
   A porta segue só em `127.0.0.1`.

Enquanto 2–6 não existirem, a descoberta responde 200 e o Bearer segue válido.
O Muse não completa o login.

## Segurança

- Segredo só em env/cofre. Nada de valor real no repositório.
- Conta de serviço com menor privilégio; revogar = remover do workspace e
  trocar a senha. Rotacionar o Bearer = trocar `MCP_BEARER_TOKEN` e reiniciar.
- Logs sem token e sem corpo. `get_subscription` não devolve CNPJ/telefone/IDs
  Stripe; `list_agents` não devolve instruções internas.
- Furo conhecido (fora deste repo): `evolution_connections.api_key` legível
  por qualquer membro do workspace — tratar em PR separado no Traciono.

## Próximas fases

- Fase 2: escritas controladas (`create_contact`, `update_contact`,
  `create_deal`, `move_deal_pipeline`) com `dry_run` + confirmação, sem delete.
- Fase 3: métricas agregadas via rota aditiva `/api/mcp/v1/*` no Traciono.
- `search_knowledge` hoje é busca textual; busca semântica exige gerar o
  embedding da query com o mesmo modelo do app (RPC `match_knowledge`).
