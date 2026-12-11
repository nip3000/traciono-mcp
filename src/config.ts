// Configuração via variáveis de ambiente. Nenhum segredo no código.
function required(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Variável de ambiente obrigatória ausente: ${name}`);
  return v;
}

export const config = {
  port: Number(process.env.PORT ?? 8787),
  // Bearer token próprio do MCP (quem chama o servidor). Gerar e guardar no cofre.
  mcpBearerToken: required("MCP_BEARER_TOKEN"),
  supabaseUrl: required("SUPABASE_URL"),
  supabaseAnonKey: required("SUPABASE_ANON_KEY"),
  // Conta de serviço do Traciono (membro do workspace, só leitura via RLS).
  serviceEmail: required("TRACIONO_SERVICE_EMAIL"),
  servicePassword: required("TRACIONO_SERVICE_PASSWORD"),
  // Workspace padrão (PARZIASOFT). Tools aceitam workspace_id explícito.
  defaultWorkspaceId: process.env.TRACIONO_WORKSPACE_ID ?? "",
};
