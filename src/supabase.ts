import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import type { Config } from "./config.js";
import type { Database } from "./database.types.js";
import { WorkspaceAccessError } from "./workspace-access.js";

// Conta de serviço: só o Bearer estático. OAuth usa createUserClient com o JWT
// do usuário, para a RLS valer com a identidade de quem autorizou.

let serviceConfig: Config | null = null;
let client: SupabaseClient<Database> | null = null;
let loginPromise: Promise<SupabaseClient<Database>> | null = null;

export function initServiceClient(config: Config): void {
  serviceConfig = config;
  client = null;
}

async function login(config: Config): Promise<SupabaseClient<Database>> {
  const sb = createClient<Database>(config.supabaseUrl, config.supabaseAnonKey, {
    auth: { persistSession: false, autoRefreshToken: true, detectSessionInUrl: false },
  });
  const { error } = await sb.auth.signInWithPassword({
    email: config.serviceEmail,
    password: config.servicePassword,
  });
  if (error) throw new Error(`Login da conta de serviço falhou: ${error.message}`);
  client = sb;
  return sb;
}

export async function getServiceClient(): Promise<SupabaseClient<Database>> {
  if (!serviceConfig) throw new Error("cliente de serviço não configurado");
  const config = serviceConfig;
  if (client) {
    const { data } = await client.auth.getSession();
    if (data.session) return client;
    client = null;
  }
  loginPromise ??= login(config).finally(() => {
    loginPromise = null;
  });
  return loginPromise;
}

/** Cliente PostgREST com o JWT do usuário. Não usa a conta de serviço. */
export function createUserClient(
  config: Pick<Config, "supabaseUrl" | "supabaseAnonKey">,
  accessToken: string,
): SupabaseClient<Database> {
  return createClient<Database>(config.supabaseUrl, config.supabaseAnonKey, {
    accessToken: async () => accessToken,
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: { Authorization: `Bearer ${accessToken}` } },
  });
}

export async function loadAllowedWorkspaceIds(client: SupabaseClient<Database>): Promise<readonly string[]> {
  const { data, error } = await client.from("workspaces").select("id");
  if (error) {
    console.log(JSON.stringify({ msg: "workspace_allowlist", ok: false }));
    throw new WorkspaceAccessError("não foi possível verificar o acesso ao workspace");
  }
  return (data ?? []).map((row) => row.id);
}
