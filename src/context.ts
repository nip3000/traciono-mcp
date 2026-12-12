import { AsyncLocalStorage } from "node:async_hooks";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "./database.types.js";
import { pickWorkspace } from "./workspace-access.js";

export type AuthMode = "user" | "service";

export type RequestContext = {
  mode: AuthMode;
  userId: string | null;
  email: string | null;
  serviceDefault: string;
  /** null até a lista de workspaces visíveis ser carregada. */
  allowed: readonly string[] | null;
  getClient: () => Promise<SupabaseClient<Database>>;
  loadAllowedWorkspaceIds: () => Promise<readonly string[]>;
};

const storage = new AsyncLocalStorage<RequestContext>();

export function runWithContext<T>(ctx: RequestContext, fn: () => Promise<T>): Promise<T> {
  return storage.run(ctx, fn);
}

export function requireContext(): RequestContext {
  const ctx = storage.getStore();
  if (!ctx) throw new Error("consulta sem contexto de autenticação");
  return ctx;
}

export async function ensureWorkspaceAccessLoaded(): Promise<void> {
  const ctx = requireContext();
  if (ctx.allowed !== null) return;
  ctx.allowed = await ctx.loadAllowedWorkspaceIds();
}

export async function getSupabase(): Promise<SupabaseClient<Database>> {
  return requireContext().getClient();
}

export function resolveWorkspaceId(workspaceId?: string): string {
  const ctx = requireContext();
  if (!ctx.allowed) throw new Error("acesso ao workspace não foi verificado");
  return pickWorkspace({
    requested: workspaceId,
    allowed: ctx.allowed,
    mode: ctx.mode,
    serviceDefault: ctx.serviceDefault,
  });
}
