import { z } from "zod";
import { getSupabase, requireContext, resolveWorkspaceId } from "./context.js";

// 20 ferramentas SOMENTE LEITURA. Sem envio de WhatsApp, sem escrita,
// sem tabelas de segredo (evolution_connections etc. nunca expostas).
// Toda consulta com workspace_id chama resolveWorkspaceId antes de from/rpc.
// A lista permitida vem da RLS da conta autenticada (usuário OAuth ou serviço).

const workspaceId = z.string().uuid().optional()
  .describe("ID do workspace. Omitir usa o único workspace da conta, ou o padrão da conta de serviço.");
const limit = z.number().int().min(1).max(200).default(50);

function sanitizeQuery(q: string): string {
  // Evita quebrar a sintaxe do .or() do PostgREST.
  return q.replace(/[,()*%\\]/g, " ").trim();
}

type Row = Record<string, unknown>;
async function run(p: PromiseLike<{ data: unknown; error: { message: string } | null }>) {
  const { data, error } = await p;
  if (error) throw new Error(error.message);
  return (data ?? []) as Row[];
}

function workspaceOf(args: Record<string, unknown>): string {
  const raw = args.workspace_id;
  return resolveWorkspaceId(typeof raw === "string" ? raw : undefined);
}

export interface ToolDef {
  name: string;
  description: string;
  inputSchema: z.ZodRawShape;
  handler: (args: Record<string, unknown>) => Promise<unknown>;
}

export const tools: ToolDef[] = [
  {
    name: "health",
    description: "Verifica se o servidor MCP e a conexão com o banco do Traciono estão ok.",
    inputSchema: {},
    handler: async () => {
      const sb = await getSupabase();
      const { error } = await sb.from("workspaces").select("id").limit(1);
      if (error) throw new Error(error.message);
      return { status: "ok", database: "connected" };
    },
  },
  {
    name: "whoami",
    description: "Retorna a conta autenticada (usuário OAuth ou conta de serviço) e os workspaces aos quais ela tem acesso.",
    inputSchema: {},
    handler: async () => {
      const ctx = requireContext();
      const sb = await getSupabase();
      let email = ctx.email;
      let userId = ctx.userId;
      if (ctx.mode === "service") {
        const { data: userData, error: userError } = await sb.auth.getUser();
        if (userError) throw new Error(userError.message);
        email = userData.user?.email ?? null;
        userId = userData.user?.id ?? null;
      }
      const workspaces = await run(sb.from("workspaces").select("id, name").order("name"));
      return { auth: ctx.mode, user_id: userId, email, workspaces };
    },
  },
  {
    name: "list_workspaces",
    description: "Lista os workspaces acessíveis pela conta autenticada.",
    inputSchema: {},
    handler: async () => {
      const sb = await getSupabase();
      return run(sb.from("workspaces").select("id, name, created_at").order("name"));
    },
  },
  {
    name: "search_contacts",
    description: "Busca contatos/leads do workspace por nome, e-mail ou telefone (texto livre).",
    inputSchema: { query: z.string().min(1), workspace_id: workspaceId, limit },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      const q = sanitizeQuery(String(a.query));
      return run(
        sb.from("contacts").select("*")
          .eq("workspace_id", workspace)
          .or(`name.ilike.%${q}%,email.ilike.%${q}%,phone.ilike.%${q}%`)
          .limit(a.limit as number),
      );
    },
  },
  {
    name: "get_contact",
    description: "Retorna um contato pelo ID, dentro do workspace.",
    inputSchema: { contact_id: z.string().uuid(), workspace_id: workspaceId },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      const rows = await run(
        sb.from("contacts").select("*")
          .eq("workspace_id", workspace)
          .eq("id", a.contact_id as string).limit(1),
      );
      return rows[0] ?? null;
    },
  },
  {
    name: "list_pipelines",
    description: "Lista os funis (pipelines) e suas etapas do workspace.",
    inputSchema: { workspace_id: workspaceId },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      return run(
        sb.from("pipelines").select("*, pipeline_stages(*)")
          .eq("workspace_id", workspace),
      );
    },
  },
  {
    name: "list_deals",
    description: "Lista negócios/oportunidades do workspace, opcionalmente filtrando por funil.",
    inputSchema: {
      workspace_id: workspaceId,
      pipeline_id: z.string().uuid().optional(),
      limit,
    },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      let q = sb.from("deals").select("*, stage:pipeline_stages(id, name, kind, pipeline_id)")
        .eq("workspace_id", workspace)
        .order("created_at", { ascending: false })
        .limit(a.limit as number);
      if (a.pipeline_id) {
        // deals não tem pipeline_id: o funil vem via stage_id -> pipeline_stages
        const stages = await run(
          sb.from("pipeline_stages").select("id")
            .eq("workspace_id", workspace).eq("pipeline_id", a.pipeline_id as string),
        );
        q = q.in("stage_id", stages.map((st) => st.id as string));
      }
      return run(q);
    },
  },
  {
    name: "get_deal",
    description: "Retorna um negócio pelo ID, dentro do workspace.",
    inputSchema: { deal_id: z.string().uuid(), workspace_id: workspaceId },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      const rows = await run(
        sb.from("deals").select("*, stage:pipeline_stages(id, name, kind, pipeline_id), contact:contacts(id, name, email, phone)")
          .eq("workspace_id", workspace)
          .eq("id", a.deal_id as string).limit(1),
      );
      return rows[0] ?? null;
    },
  },
  {
    name: "list_conversations",
    description: "Lista conversas recentes do workspace (WhatsApp).",
    inputSchema: { workspace_id: workspaceId, limit },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      return run(
        sb.from("conversations").select("*")
          .eq("workspace_id", workspace)
          .order("created_at", { ascending: false })
          .limit(a.limit as number),
      );
    },
  },
  {
    name: "get_conversation",
    description: "Retorna uma conversa pelo ID com as mensagens mais recentes.",
    inputSchema: {
      conversation_id: z.string().uuid(),
      workspace_id: workspaceId,
      messages_limit: z.number().int().min(1).max(200).default(50),
    },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      const conv = await run(
        sb.from("conversations").select("*")
          .eq("workspace_id", workspace).eq("id", a.conversation_id as string).limit(1),
      );
      if (!conv[0]) return null;
      const messages = await run(
        sb.from("messages").select("*")
          .eq("workspace_id", workspace)
          .eq("conversation_id", a.conversation_id as string)
          .order("created_at", { ascending: false })
          .limit(a.messages_limit as number),
      );
      return { conversation: conv[0], messages: messages.reverse() };
    },
  },
  {
    name: "search_messages",
    description: "Busca mensagens por texto dentro do workspace.",
    inputSchema: { query: z.string().min(1), workspace_id: workspaceId, limit },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      const q = sanitizeQuery(String(a.query));
      return run(
        sb.from("messages").select("*")
          .eq("workspace_id", workspace)
          .ilike("content", `%${q}%`)
          .order("created_at", { ascending: false })
          .limit(a.limit as number),
      );
    },
  },
  {
    name: "list_tasks",
    description: "Lista tarefas/follow-ups de negócios do workspace.",
    inputSchema: { workspace_id: workspaceId, limit },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      return run(
        sb.from("deal_tasks").select("*")
          .eq("workspace_id", workspace)
          .order("created_at", { ascending: false })
          .limit(a.limit as number),
      );
    },
  },
  {
    name: "list_appointments",
    description: "Lista compromissos da agenda do workspace.",
    inputSchema: { workspace_id: workspaceId, limit },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      return run(
        sb.from("appointments").select("*")
          .eq("workspace_id", workspace)
          .order("starts_at", { ascending: true })
          .limit(a.limit as number),
      );
    },
  },
  {
    name: "list_products",
    description: "Lista produtos do workspace.",
    inputSchema: { workspace_id: workspaceId, limit },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      return run(
        sb.from("products").select("*")
          .eq("workspace_id", workspace)
          .limit(a.limit as number),
      );
    },
  },
  {
    name: "list_plans",
    description: "Lista os planos do site (site_plans).",
    inputSchema: { workspace_id: workspaceId, limit },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      return run(
        sb.from("site_plans").select("*")
          .eq("workspace_id", workspace)
          .order("position").limit(a.limit as number),
      );
    },
  },
  {
    name: "get_subscription",
    description: "Retorna as solicitações/assinatura do workspace.",
    inputSchema: { workspace_id: workspaceId, limit },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      return run(
        sb.from("subscription_requests").select("id, workspace_id, plan_id, status, billing_cycle, payment_method, company_name, access_until, created_at")
          .eq("workspace_id", workspace)
          .order("created_at", { ascending: false })
          .limit(a.limit as number),
      );
    },
  },
  {
    name: "search_knowledge",
    description: "Busca textual na base de conhecimento do workspace (título/conteúdo).",
    inputSchema: { query: z.string().min(1), workspace_id: workspaceId, limit },
    handler: async (a) => {
      // O RPC match_knowledge exige embedding da query (modelo do app);
      // sem ele, busca textual direta em knowledge_items.
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      const q = sanitizeQuery(String(a.query));
      return run(
        sb.from("knowledge_items").select("id, title, content, kind, segment, outcome, tags, created_at")
          .eq("workspace_id", workspace)
          .or(`title.ilike.%${q}%,content.ilike.%${q}%`)
          .limit(a.limit as number),
      );
    },
  },
  {
    name: "team_metrics",
    description: "Métricas da equipe do workspace (RPC team_report).",
    inputSchema: {
      workspace_id: workspaceId,
      since: z.string().optional().describe("Data inicial ISO. Padrão: 30 dias atrás."),
    },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      const since = (a.since as string) ??
        new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
      const { data, error } = await sb.rpc("team_report", {
        _workspace_id: workspace,
        _since: since,
      });
      if (error) throw new Error(error.message);
      return data ?? {};
    },
  },
  {
    name: "campaign_stats",
    description: "Estatísticas de campanhas do workspace.",
    inputSchema: { workspace_id: workspaceId },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      const { data, error } = await sb.rpc("campaign_stats", {
        _workspace_id: workspace,
      });
      if (error) throw new Error(error.message);
      return data ?? [];
    },
  },
  {
    name: "list_agents",
    description: "Lista os agentes de IA configurados no workspace (sem credenciais).",
    inputSchema: { workspace_id: workspaceId, limit },
    handler: async (a) => {
      const workspace = workspaceOf(a);
      const sb = await getSupabase();
      return run(
        sb.from("agents").select("id, workspace_id, name, created_at, updated_at")
          .eq("workspace_id", workspace)
          .order("created_at", { ascending: false })
          .limit(a.limit as number),
      );
    },
  },
];
