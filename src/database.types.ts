// Auto-generated types based on Traciono Supabase schema (54 tables)
// Refer to: C:/Obsidian/PARZIASOFT/10 Agentes/leo/Perfil/SOUL.md
// and the Fase 0 auditoria: C:/Users/Natan/Parziasoft/dev/traciono-mcp/docs/fase-0-auditoria.md

// Type for the Supabase public database
// RLS policies enforce is_workspace_member(workspace_id) on 49 of 54 tables
// 5 tables require service role: audit_log, internal_job_tokens, app_user_connections,
// social_channel_tokens, web_chat_sessions

// Enum values (all texto livre, não há tipos enum no banco):
// conversations.channel: 'whatsapp'
// messages.role: 'lead' | 'human' | 'agent'
// deals.kind: 'sales'
// pipeline_stages.kind: 'open' | 'won' | 'lost' | 'support' | 'support_done'

// Workspace ID used by PARZIASOFT: cd4f7eb4-2b86-4901-92bd-d0af1fb808a6

// Tabelas principais para Fase 1 (somente leitura):
// - workspaces, workspace_members, workspace_settings, profiles (Contexto)
// - contacts, custom_fields, lead_sources, lead_source_events, loss_reasons (Contatos/leads)
// - pipelines, pipeline_stages, deals, deal_events, deal_comments, deal_items, proposals (Funil)
// - conversations, messages, quick_replies, reply_suggestions, message_templates, agent_questions, agents, campaigns, campaign_targets, followup_audios, evolution_connections (Conversas)
// - deal_tasks, task_columns (Tarefas)
// - appointments, booking_pages (Agenda)
// - products, site_plans, site_testimonials, subscription_requests (Produtos/assinatura)
// - knowledge_items, knowledge_files, knowledge_attachments, knowledge_tags (Conhecimento)
// - team_report, campaign_stats (Métricas)
// - audit_log (gatilho em ~26 tabelas, leitura apenas com service role)

// Tabelas fora do escopo MCP (exposição de segredos):
// - internal_job_tokens, app_user_connections, social_channel_tokens, evolution_connections

// Nota: todas as queries MUST incluir o contexto workspace_id via set_workspace_context()
// A RLS política is_workspace_member() garantirá isolamento entre tenants.

export type {};

// Types simplificados - em produção gerar com supabase gen types
// export interface Database extends PublicSchema { ... }
