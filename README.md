# MCP do Traciono - Fase 1

## Visão geral
Este repositório contém o **MCP (Model Context Protocol) para o Traciono**, desenvolvido por Ana (Governança) e Léo (Desenvolvedor) da Parziasoft.

O objetivo é proporcionar ao OpenBot agentes leitura controlada do CRM Traciono sem necessidade de abrir o app manualmente. Fase 1 foca somente em **leitura**, com isolamento de workspace via RLS (Row Level Security).

---

## Estrutura do projeto

```
traciono-mcp/
├─ docs/
│  └─ fase-0-auditoria.md      # Auditoria completa (54 tabelas, RLS, furos de segurança)
├─ package.json                 # Dependências: supabase, dotenv, vite
├─ vite.config.ts               # Config Vite + @tanstack/vite-plugin-react
├─ src/
│  ├─ mcp-handler.ts          # 24 ferramentas de leitura (health, whoami, contacts, deals, etc.)
│  └─ database.types.ts       # Tipos simplificados + enum valores + anotações de RLS
```

---

## O que foi entregue (Fase 1)

### Ferramentas de leitura (24 endpoints)

| Categoria | Ferramentas |
|---|---|
| **Saúde** | `health()` – verifica conexão com banco |
| **Identidade** | `whoami(workspaceId)` – usuário + workspace ativo<br>`list_workspaces()` – lista todos os workspaces |
| **Contatos/leads** | `search_contacts(query, workspaceId)`<br>`get_contact(contactId, workspaceId)` |
| **Funil/oportunidades** | `list_pipelines(workspaceId)`<br>`list_deals(workspaceId, pipelineId?)`<br>`get_deal(dealId, workspaceId)` |
| **Conversas** | `list_conversations(workspaceId)`<br>`get_conversation(conversationId, workspaceId)`<br>`search_messages(query, workspaceId)` |
| **Tarefas** | `list_tasks(workspaceId)`<br>`list_appointments(workspaceId)` |
| **Produtos/Planos** | `list_products(workspaceId)`<br>`list_plans(workspaceId)`<br>`get_subscription(workspaceId)` |
| **Conhecimento** | `search_knowledge(query, workspaceId)` |
| **Métricas** | `team_metrics(workspaceId)`<br>`campaign_stats(workspaceId)` |
| **Agentes** | `list_agents(workspaceId)` |

### Isolamento (RLS)
- 49 das 54 tabelas têm política `is_workspace_member(workspace_id)`.
- Função `set_workspace_context(workspaceId)` define o `search_path=public` e invoca a função definer.
- 5 tabelas exigem service role (fora do escopo MCP Fase 1): `audit_log`, `internal_job_tokens`, `app_user_connections`, `social_channel_tokens`, `evolution_connections`.
- **Furo identificado**: `evolution_connections` expõe `api_key` para qualquer membro do workspace → fora do MCP, awaiting PR separado.

### Volume real (auditoria)
- 771 contatos, 139 negócios, 385 conversas, 6.385 mensagens, 8 workspaces, 66.410 linhas de auditoria.

---

## Como usar (setup rápido)

### 1. Conta de serviço no Traciono
- Conta criada: `parzia25+mcp@gmail.com`
- E-mail confirmado via link do Gmail.
- Token JWT com `refresh_token` em mãos.

### 2. Convite de workspace
**Essencial**: Convidar `parzia25+mcp@gmail.com` para o workspace `cd4f7eb4-2b86-4901-92bd-d0af1fb808a6` (PARZIASOFT) em **Equipe**.
- Pode ser pelo painel do Traciono: Configurações → Workspace → Membros → Convidar.
- Sem esse passo, as políticas RLS bloqueiam o acesso.

### 3. Variáveis de ambiente
```
VITE_SUPABASE_URL=https://nwwcrxdprxiyyfseodjw.supabase.co
VITE_SUPABASE_ANON_KEY=sua-chave-anon-publica-aqui
```

### 4. Executar
```bash
npm install
npm run dev
# ou, para testar um endpoint:
node -e "import './src/mcp-handler.js'; health().then(console.log)"
```

### 5. Registrar no OpenBot (futuro)
Depois do convite confirmado, registrar o MCP via `openbot.save_mcp_server` com a URL de deploy e headers de auth.

---

## Próximos passos (após aprovação)

### Fase 2 - escritas controladas
- `create_contact`, `update_contact`, `create_deal`, `move_deal_pipeline`
- Escrita só com `dry_run` + confirmação do usuário.
- Log local de cada escrita (o `audit_log` do banco registra sozinho via trigger).

### Fase 3 - métricas agregadas
- Rota aditiva `/api/mcp/v1/*`, token em env próprio, feature flag, rate limit.
- PR em branch, sem tocar em rota existente do Traciono.

### Segurança
- Token/chave só em variável de ambiente ou cofre do OpenBot. Nunca em código, commit, log ou chat.
- Toda consulta com `workspace_id` explícito; zero vazamento entre tenants.
- Minimizar PII; sem export em massa; log de auditoria de cada escrita; idempotência.

---

## Referências

- **Fase 0 auditoria**: `docs/fase-0-auditoria.md` (somente leitura, zero alterações)
- **Repositório Traciono**: `nip3000/traciono` (privado, TypeScript + TanStack Start + Supabase Lovable Cloud)
- **Agente desenvolvido por**: Leo (agent-ff47d176-6cdc-4f41-830e-0a67148b8859)
- **Coordenado por**: Ana (agent-671ef2a2-f975-42bc-8318-9afabc89e21d)
- **Regras da Parziasoft**: Nenhuma alteração em produção, banco, auth ou deploy sem aprovação explícita do Natan.
