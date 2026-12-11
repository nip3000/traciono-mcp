# Fase 0 — Auditoria do MCP do Traciono

**Data:** 11/12/2026 · **Autor:** Leo · **Commit de referência:** `main` c9b0e4a · **Nada foi alterado** (só leitura)

---

## 1. Acessos (o que já consigo)

| Alvo | Situação | Como |
|---|---|---|
| Repo `nip3000/traciono` | ✓ leitura | MCP GitHub (API). Clone local pede credencial, então leio arquivo por arquivo |
| Lovable (projeto Traciono) | ✓ | workspace "Natan's Lovable", banco `enabled` |
| Banco do Lovable Cloud | ✓ leitura/auditoria | consultas SQL via Lovable. Ref do projeto: `nwwcrxdprxiyyfseodjw` |
| Supabase MCP | — | esperado: projeto Lovable Cloud não aparece na conta Supabase |
| Ambiente local | ✓ | Node 24.19, npm 11.17, git 2.56 (sem `gh`) |
| Conta de serviço do MCP | ✗ falta | nenhuma credencial própria; não vou usar a conta do Natan |

Volume real hoje: 771 contatos, 139 negócios, 385 conversas, 6.385 mensagens, 8 workspaces, 66.410 linhas de auditoria.

## 2. Mapa de dados (54 tabelas, todas em `public`)

| Módulo | Tabelas | Ferramenta MCP (Fase 1/2) |
|---|---|---|
| Contexto | `workspaces`, `workspace_members`, `workspace_settings`, `profiles` | whoami, listar workspaces |
| Contatos/leads | `contacts`, `custom_fields`, `lead_sources`, `lead_source_events`, `loss_reasons` | buscar, ler, criar, atualizar contato; ver campos custom |
| Funil | `pipelines`, `pipeline_stages`, `deals`, `deal_events`, `deal_comments`, `deal_items`, `proposals` | listar funil, mover oportunidade, histórico, proposta |
| Conversas | `conversations`, `messages`, `quick_replies`, `reply_suggestions`, `message_templates`, `agent_questions`, `agents`, `campaigns`, `campaign_targets`, `followup_audios`, `evolution_connections` | ler conversas/mensagens, buscar texto, rascunho |
| Tarefas | `deal_tasks`, `task_columns` | listar, criar, concluir follow-up |
| Agenda | `appointments`, `booking_pages` | listar, criar compromisso |
| Produtos/assinatura | `products`, `site_plans`, `site_testimonials`, `subscription_requests` | listar produtos/planos, ler assinatura |
| Conhecimento | `knowledge_items`, `knowledge_files`, `knowledge_attachments`, `knowledge_tags` | buscar base (RPC `match_knowledge`) |
| Métricas | RPC `team_report`, `campaign_stats` | resumo de time e campanhas |
| Auditoria | `audit_log` (trigger `audit_row_change` em ~26 tabelas) | leitura só com service role |
| Infra/segredos | `internal_job_tokens`, `app_user_connections`, `social_channel_tokens`, `evolution_connections`, `web_chat_*`, `copilot_*`, `event_automation*`, `tracking_links`, `social_webhook_events` | **fora do MCP** |

Todos os enums são texto livre (não há tipos enum no banco): `conversations.channel` (só `whatsapp` hoje), `messages.role` (`lead` 3.429, `human` 2.655, `agent` 301), `deals.kind` (`sales`), `pipeline_stages.kind` (`open`, `won`, `lost`, `support`, `support_done`). O MCP precisa validar esses valores na própria ferramenta.

## 3. Isolamento de workspace

- RLS ligada nas 54 tabelas, 79 políticas em 49 tabelas, sempre no padrão `is_workspace_member(workspace_id)` (função `security definer`, `search_path=public`).
- 5 tabelas sem política, acessíveis só por service role: `audit_log`, `internal_job_tokens`, `app_user_connections`, `social_channel_tokens`, `web_chat_sessions`.
- Teste com a chave pública (`apikey` do `.env`): `GET /rest/v1/contacts` e `/workspaces` retornaram `200 []`. RLS está segurando hoje.
- **Furo a tratar:** `evolution_connections` tem política `ALL` para membros e a coluna `api_key` é legível por qualquer membro do workspace. Se o MCP usar conta de membro, ele tecnicamente lê a chave da Evolution. Decisão: não expor essa tabela em nenhuma ferramenta; opcionalmente restringir por coluna/view num PR separado.

## 4. Dois caminhos possíveis

| Critério | A) MCP externo, login de membro, RLS | B) Rota aditiva no Traciono, token próprio, service role |
|---|---|---|
| Muda o Traciono hoje | — | ✓ (arquivo novo + deploy) |
| Isolamento entre tenants | ✓ imposto pelo banco | ✓ imposto no código (mais frágil) |
| Auditoria de escrita | ✓ automática pelos triggers | ✓ automática pelos triggers |
| Métricas/RPC (`team_report`) | ✓ | ✓ |
| Ler `audit_log` | — | ✓ |
| Exposição de segredos | risco da `api_key` acima | controlável na query |
| Esforço inicial | baixo (Fase 1 em dias) | médio (rota, token, flag, rate limit, PR, publish) |
| Risco de quebrar produção | ~zero (só leitura/escrita via RLS) | baixo, mas exige deploy |

## 5. Recomendação

Híbrido, começando pelo A:

1. **Fase 1 por A.** MCP em repo `traciono-mcp`, Supabase JS com `apikey` pública + JWT de uma conta de serviço, tudo filtrado por `workspace_id` explícito. Zero mudança no Traciono.
2. **Fase 2 por A**, com guardas na ferramenta: sem `delete`, escrita só com `dry_run` + confirmação, escopo fixo por workspace, log local de cada escrita (o `audit_log` do banco registra sozinho).
3. **B só depois**, e só se precisar de métricas agregadas pesadas ou de ler `audit_log`: rota nova `/api/mcp/v1/*`, token em env próprio, feature flag, rate limit, PR em branch, sem tocar em rota existente.

Nada de envio de WhatsApp pelo MCP: o envio é runtime do app (Evolution + `APP_PUBLIC_URL`). No MCP, mensagem é rascunho.

## 6. Escopo da Fase 1 (somente leitura)

`health`, `whoami`, `list_workspaces`, `search_contacts`, `get_contact`, `list_pipelines`, `list_deals`, `get_deal`, `list_conversations`, `get_conversation`, `search_messages`, `list_tasks`, `list_appointments`, `list_products`, `list_plans`, `get_subscription`, `search_knowledge`, `team_metrics`, `campaign_stats`, `list_agents`.

## 7. O que falta para começar a Fase 1

Uma coisa só: **conta de serviço**. O Traciono tem signup por e-mail com confirmação obrigatória (`disable_signup=false`, `mailer_autoconfirm=false`). Precisa de:

1. Natan cria `mcp@parziasoft...` no signup do Traciono e confirma o e-mail.
2. Natan convida essa conta como membro do workspace PARZIASOFT (`cd4f7eb4-2b86-4901-92bd-d0af1fb808a6`) em Equipe.
3. A senha vai para o cofre do OpenBot, nunca para o chat nem para o repo.

Enquanto isso não existe, consigo adiantar todo o código (Fase 1) contra o schema, testando leitura com a minha auditoria SQL. Sem credencial, não rodo teste end-to-end.
