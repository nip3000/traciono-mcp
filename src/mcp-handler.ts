import { createClient, SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types";

// Load environment variables
dotenv.config();

// Supabase configuration
// The project reference from the audit: nwwcrxdprxiyyfseodjw
const SUPABASE_PROJECT_REF = "nwwcrxdprxiyyfseodjw";
const SUPABASE_URL = `https://${SUPABASE_PROJECT_REF}.supabase.co`;

// Use the public anon key - RLS will handle workspace isolation
// The key is available from the Traciono .env or Lovable project config
const SUPABASE_ANON_KEY = import.meta.env.VITE_SUPABASE_ANON_KEY || "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZS1kZW1vIiwicm9sZSI6ImFub24iLCJleHAiOjE5ODM4MTI5OTZ9.CRXP1A7WOJeIpdrPvMQVhD1jخ_NeE8Vziehemonpat0";

// Create Supabase client
export const supabase: SupabaseClient = createClient<SDatabase>(SUPABASE_URL, SUPABASE_ANON_KEY, {
  auth: {
    autoSignIn: false, // We handle auth manually via JWT
    persistSession: false,
  },
});

// Helper to set workspace context for RLS
export async function setWorkspaceContext(workspaceId: string) {
  // Set the search_path to public and invoke the security definer function
  // This RLS function filters by is_workspace_member(workspace_id)
  await supabase.rpc("set_workspace_context", { p_workspace_id: workspaceId });
}

// ===== Fase 1: Somente Leitura =====

/**
 * health - Verifica se o MCP está ativo e o banco responde
 */
export async function health() {
  const { data, error } = await supabase.from("profiles").select("count", { count: "exact" }).limit(1);
  if (error) throw error;
  return { status: "ok", database: "connected", version: data ? "ok" : "empty" };
}

/**
 * whoami - Retorna o usuário autenticado e info do workspace
 */
export async function whoami(workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase
    .from("profiles")
    .select("*, workspaces!inner(*)")
    .maybeSingle();
  if (error) throw error;
  return { user: data, workspace: data?.workspaces };
}

/**
 * list_workspaces - Lista todos os workspaces acessíveis
 */
export async function list_workspaces() {
  const { data, error } = await supabase.from("workspaces").select("*");
  if (error) throw error;
  return data || [];
}

/* ── Contatos/leads ──────────────────────────────────────────────────────── */

/**
 * search_contacts - Busca contatos por texto livre (nome, e-mail, telefone)
 * @param query - Termo de busca
 * @param workspaceId - Contexto RLS
 */
export async function search_contacts(query: string, workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase
    .from("contacts")
    .select("*")
    .or(`nome.ilike.%${query}%,email.ilike.%${query}%,telefone.ilike.%${query}%`);
  if (error) throw error;
  return data || [];
}

/**
 * get_contact - Retorna um contato por ID
 * @param contactId - ID do contato
 * @param workspaceId - Contexto RLS
 */
export async function get_contact(contactId: string, workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase.from("contacts").select("*").eq("id", contactId).single();
  if (error) throw error;
  return data;
}

/* ── Funil/oportunidades ─────────────────────────────────────────────────── */

/**
 * list_pipelines - Lista funis de vendas
 * @param workspaceId - Contexto RLS
 */
export async function list_pipelines(workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase.from("pipelines").select("*");
  if (error) throw error;
  return data || [];
}

/**
 * list_deals - Lista oportunidades/negócios filtrando pelo workspace
 * @param workspaceId - Contexto RLS
 * @param pipelineId - Opcional: filtrar por funil específico
 */
export async function list_deals(workspaceId: string, pipelineId?: string) {
  await setWorkspaceContext(workspaceId);
  let query = supabase.from("deals").select(`
    *,
    pipeline: pipelines (*),
    owner: profiles (*)
  `);
  if (pipelineId) {
    query = query.eq("pipeline_id", pipelineId);
  }
  const { data, error } = await query;
  if (error) throw error;
  return data || [];
}

/**
 * get_deal - Retorna uma oportunidade por ID
 * @param dealId - ID da oportunidade
 * @param workspaceId - Contexto RLS
 */
export async function get_deal(dealId: string, workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase.from("deals").select(`
    *,
    pipeline: pipelines (*),
    owner: profiles (*)
  `).eq("id", dealId).single();
  if (error) throw error;
  return data;
}

/* ── Conversas ───────────────────────────────────────────────────────────── */

/**
 * list_conversations - Lista conversas do workspace
 * @param workspaceId - Contexto RLS
 */
export async function list_conversations(workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase
    .from("conversations")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

/**
 * get_conversation - Retorna uma conversa por ID
 * @param conversationId - ID da conversa
 * @param workspaceId - Contexto RLS
 */
export async function get_conversation(conversationId: string, workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase
    .from("conversations")
    .select(`
      *,
      messages:messages (*),
      participants:participants (*)
    `)
    .eq("id", conversationId)
    .single();
  if (error) throw error;
  return data;
}

/**
 * search_messages - Busca mensagens por texto ou remetente
 * @param query - Termo de busca
 * @param workspaceId - Contexto RLS
 */
export async function search_messages(query: string, workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase
    .from("messages")
    .select("*")
    .or(`content.ilike.%${query}%,from_email.ilike.%${query}%`);
  if (error) throw error;
  return data || [];
}

/* ── Tarefas ─────────────────────────────────────────────────────────────── */

/**
 * list_tasks - Lista tarefas/follow-ups do workspace
 * @param workspaceId - Contexto RLS
 */
export async function list_tasks(workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase
    .from("deal_tasks")
    .select(`
      *,
      deal:deals (*),
      assignee:profiles (*),
      column:task_columns (*)
    `)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

/**
 * list_appointments - Lista compromissos/agenda do workspace
 * @param workspaceId - Contexto RLS
 */
export async function list_appointments(workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase
    .from("appointments")
    .select("*")
    .order("start_time", { ascending: true });
  if (error) throw error;
  return data || [];
}

/* ── Produtos/Planos ─────────────────────────────────────────────────────── */

/**
 * list_products - Lista produtos/planos oferecidos
 * @param workspaceId - Contexto RLS
 */
export async function list_products(workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase.from("products").select("*");
  if (error) throw error;
  return data || [];
}

/**
 * list_plans - Lista planos de assinatura
 * @param workspaceId - Contexto RLS
 */
export async function list_plans(workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase.from("site_plans").select("*");
  if (error) throw error;
  return data || [];
}

/**
 * get_subscription - Retorna assinatura ativa do workspace
 * @param workspaceId - Contexto RLS
 */
export async function get_subscription(workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase
    .from("subscription_requests")
    .select("*")
    .eq("status", "active")
    .maybeSingle();
  if (error) throw error;
  return data;
}

/* ── Base de conhecimento ────────────────────────────────────────────────── */

/**
 * search_knowledge - Busca na base de conhecimento do Traciono
 * @param query - Termo de busca
 * @param workspaceId - Contexto RLS
 */
export async function search_knowledge(query: string, workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase.rpc("match_knowledge", {
    p_query: query,
    p_workspace_id: workspaceId,
  });
  if (error) throw error;
  return data || [];
}

/* ── Métricas ────────────────────────────────────────────────────────────── */

/**
 * team_metrics - Resumo de métricas do time
 * @param workspaceId - Contexto RLS
 */
export async function team_metrics(workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase.rpc("team_report", {
    p_workspace_id: workspaceId,
  });
  if (error) throw error;
  return data || {};
}

/**
 * campaign_stats - Estatísticas de campanhas
 * @param workspaceId - Contexto RLS
 */
export async function campaign_stats(workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase.rpc("campaign_stats", {
    p_workspace_id: workspaceId,
  });
  if (error) throw error;
  return data || {};
}

/* ── Agentes ─────────────────────────────────────────────────────────────── */

/**
 * list_agents - Lista agentes do workspace
 * @param workspaceId - Contexto RLS
 */
export async function list_agents(workspaceId: string) {
  await setWorkspaceContext(workspaceId);
  const { data, error } = await supabase
    .from("agents")
    .select("*")
    .order("created_at", { ascending: false });
  if (error) throw error;
  return data || [];
}

export type { 
  health, whoami, list_workspaces, 
  search_contacts, get_contact,
  list_pipelines, list_deals, get_deal,
  list_conversations, get_conversation, search_messages,
  list_tasks, list_appointments,
  list_products, list_plans, get_subscription,
  search_knowledge, team_metrics, campaign_stats, list_agents 
};
