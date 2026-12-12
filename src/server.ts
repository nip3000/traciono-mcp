import { supabaseAccessTokenVerifier } from "./access-token.js";
import { loadConfig } from "./config.js";
import { createApp } from "./http-app.js";
import { createUserClient, getServiceClient, initServiceClient } from "./supabase.js";

// Servidor MCP (Streamable HTTP, stateless) somente leitura do Traciono.
// OAuth 2.1: o JWT do Supabase Auth consulta como o usuário (RLS).
// MCP_BEARER_TOKEN continua na conta de serviço.

const config = loadConfig();
initServiceClient(config);

const httpServer = createApp({
  config,
  verifyAccessToken: supabaseAccessTokenVerifier(config),
  createUserClient: (token) => createUserClient(config, token),
  createServiceClient: () => getServiceClient(),
});

httpServer.listen(config.port, () => {
  console.log(`traciono-mcp ouvindo em :${config.port} (POST /mcp, GET /health, OAuth + Bearer)`);
});
