import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { loadConfig } from "./config.js";
import { ISSUER } from "./test-helpers.js";

const env = {
  MCP_BEARER_TOKEN: "token-bem-longo",
  SUPABASE_URL: "https://nwwcrxdprxiyyfseodjw.supabase.co",
  SUPABASE_ANON_KEY: "anon",
  TRACIONO_SERVICE_EMAIL: "a@b.c",
  TRACIONO_SERVICE_PASSWORD: "senha",
};

describe("loadConfig", () => {
  it("deriva o issuer canônico da URL do projeto", () => {
    const config = loadConfig(env);
    assert.equal(config.authIssuer, ISSUER);
    assert.equal(config.publicUrl, "https://mcp-traciono.parziasoft.com.br");
  });

  it("recusa URL de proxy como issuer", () => {
    assert.throws(
      () => loadConfig({ ...env, SUPABASE_URL: "https://proxy.example.com" }),
      /SUPABASE_AUTH_ISSUER/,
    );
    assert.throws(
      () => loadConfig({
        ...env,
        SUPABASE_URL: "https://proxy.example.com",
        SUPABASE_AUTH_ISSUER: "https://proxy.example.com/auth/v1",
      }),
      /supabase\.co/,
    );
  });

  it("aceita o issuer explícito do mesmo projeto", () => {
    const config = loadConfig({ ...env, SUPABASE_AUTH_ISSUER: `${ISSUER}/` });
    assert.equal(config.authIssuer, ISSUER);
  });

  it("recusa MCP_PUBLIC_URL com path", () => {
    assert.throws(
      () => loadConfig({ ...env, MCP_PUBLIC_URL: "https://mcp.example.com/mcp" }),
      /path/,
    );
  });
});
