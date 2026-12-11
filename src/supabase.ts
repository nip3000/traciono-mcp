import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { config } from "./config.js";
import type { Database } from "./database.types.js";

// Cliente Supabase autenticado como a conta de serviço.
// A RLS (is_workspace_member) é quem isola os tenants; toda query
// também filtra workspace_id explicitamente (defesa em profundidade).
let client: SupabaseClient<Database> | null = null;
let loginPromise: Promise<SupabaseClient<Database>> | null = null;

async function login(): Promise<SupabaseClient<Database>> {
  const sb = createClient<Database>(config.supabaseUrl, config.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: true },
  });
  const { error } = await sb.auth.signInWithPassword({
    email: config.serviceEmail,
    password: config.servicePassword,
  });
  if (error) throw new Error(`Login da conta de serviço falhou: ${error.message}`);
  client = sb;
  return sb;
}

export async function getSupabase(): Promise<SupabaseClient<Database>> {
  if (client) {
    const { data } = await client.auth.getSession();
    if (data.session) return client;
    client = null;
  }
  loginPromise ??= login().finally(() => (loginPromise = null));
  return loginPromise;
}

export function resolveWorkspaceId(workspaceId?: string): string {
  const id = workspaceId || config.defaultWorkspaceId;
  if (!id) throw new Error("workspace_id não informado e TRACIONO_WORKSPACE_ID não configurado");
  return id;
}
