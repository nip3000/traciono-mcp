import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { ISSUER, PUBLIC_URL } from "./test-helpers.js";
import {
  BEARER,
  WS_A,
  WS_B,
  WS_SERVICE,
  fakeDb,
  initializeBody,
  postMcp,
  testConfig,
  toolCall,
  unsignedJwt,
  userJwt,
  withApp,
} from "./test-helpers.js";

const METADATA = `${PUBLIC_URL}/.well-known/oauth-protected-resource/mcp`;

function challengeOf(response: Response): string {
  return response.headers.get("www-authenticate") ?? "";
}

describe("HTTP /mcp", () => {
  it("responde 401 com WWW-Authenticate e o resource_metadata", async () => {
    await withApp({}, async (baseUrl) => {
      const missing = await postMcp(baseUrl, initializeBody);
      assert.equal(missing.status, 401);
      assert.match(challengeOf(missing), new RegExp(`resource_metadata="${METADATA.replaceAll(".", "\\.")}"`));
      assert.match(challengeOf(missing), /error="invalid_token"/);
      const body = await missing.json() as { error: string };
      assert.equal(body.error, "unauthorized");
      assert.equal(JSON.stringify(body).includes(BEARER), false);

      const wrong = await postMcp(baseUrl, initializeBody, { authorization: "Bearer outro-token" });
      assert.equal(wrong.status, 401);
      assert.match(challengeOf(wrong), /resource_metadata=/);
    });
  });

  it("aceita o Bearer estático sem tratar o segredo como JWT", async () => {
    let verifyCalls = 0;
    const shaped = unsignedJwt({
      iss: ISSUER,
      role: "authenticated",
      exp: Math.floor(Date.now() / 1000) + 3600,
    });
    await withApp({
      config: testConfig({ mcpBearerToken: shaped }),
      verifyAccessToken: async () => {
        verifyCalls += 1;
        return { id: "nao", email: null };
      },
    }, async (baseUrl) => {
      const response = await postMcp(baseUrl, initializeBody, { authorization: `Bearer ${shaped}` });
      assert.equal(response.status, 200);
      const body = await response.json() as { result?: { serverInfo?: { name?: string } } };
      assert.equal(body.result?.serverInfo?.name, "traciono-mcp");
      assert.equal(response.headers.get("content-type")?.includes("application/json"), true);
      assert.equal(verifyCalls, 0);
    });
  });

  it("aceita JWT de usuário validado e recusa o que o validador nega", async () => {
    const token = userJwt();
    let seen = "";
    await withApp({
      verifyAccessToken: async (got) => {
        seen = got;
        return got === token ? { id: "user-a", email: "a@example.com" } : null;
      },
      createUserClient: () => { throw new Error("initialize não consulta o banco"); },
    }, async (baseUrl) => {
      const ok = await postMcp(baseUrl, initializeBody, { authorization: `Bearer ${token}` });
      assert.equal(ok.status, 200);
      assert.equal(seen, token);
      const bad = await postMcp(baseUrl, initializeBody, { authorization: "Bearer eyJhbGciOi.payload.sig" });
      assert.equal(bad.status, 401);
      assert.match(challengeOf(bad), /resource_metadata=/);
    });
  });

  it("GET /mcp devolve informação e não abre stream quando o cliente pede só SSE", async () => {
    await withApp({}, async (baseUrl) => {
      const info = await fetch(`${baseUrl}/mcp`, { headers: { accept: "application/json" } });
      assert.equal(info.status, 200);
      const body = await info.json() as { endpoint: string; transport: string };
      assert.equal(body.endpoint, `${PUBLIC_URL}/mcp`);
      assert.equal(body.transport, "streamable-http");

      const sse = await fetch(`${baseUrl}/mcp`, { headers: { accept: "text/event-stream" } });
      assert.equal(sse.status, 405);
      assert.match(sse.headers.get("allow") ?? "", /POST/);
    });
  });

  it("limita o corpo e o IP real atrás do proxy, ignorando o prefixo forjado", async () => {
    await withApp({ config: testConfig({ maxBodyBytes: 64, rateLimitPerMinute: 1 }) }, async (baseUrl) => {
      const huge = await postMcp(
        baseUrl,
        { padding: "x".repeat(200) },
        { authorization: `Bearer ${BEARER}` },
      );
      assert.equal(huge.status, 413);

      const first = await fetch(`${baseUrl}/mcp`, {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "x-forwarded-for": "198.51.100.9, 203.0.113.10",
        },
        body: JSON.stringify(initializeBody),
      });
      assert.equal(first.status, 401);
      const sameClient = await fetch(`${baseUrl}/mcp`, {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "x-forwarded-for": "203.0.113.10",
        },
        body: JSON.stringify(initializeBody),
      });
      assert.equal(sameClient.status, 429);
      const otherClient = await fetch(`${baseUrl}/mcp`, {
        method: "POST",
        headers: {
          accept: "application/json",
          "content-type": "application/json",
          "x-forwarded-for": "203.0.113.11",
        },
        body: JSON.stringify(initializeBody),
      });
      assert.equal(otherClient.status, 401);
    });
  });
});

describe("descoberta OAuth", () => {
  it("publica o recurso protegido e JSON válido do servidor de autorização", async () => {
    await withApp({
      fetchMetadata: async () => { throw new Error("supabase fora"); },
    }, async (baseUrl) => {
      for (const path of [
        "/.well-known/oauth-protected-resource",
        "/.well-known/oauth-protected-resource/mcp",
      ]) {
        const response = await fetch(`${baseUrl}${path}`);
        assert.equal(response.status, 200);
        const doc = await response.json() as { resource: string; authorization_servers: string[] };
        assert.equal(doc.resource, `${PUBLIC_URL}/mcp`);
        assert.deepEqual(doc.authorization_servers, [ISSUER]);
      }
      for (const path of [
        "/.well-known/oauth-authorization-server",
        "/.well-known/oauth-authorization-server/auth/v1",
        "/.well-known/openid-configuration",
        "/.well-known/openid-configuration/auth/v1",
      ]) {
        const response = await fetch(`${baseUrl}${path}`);
        assert.equal(response.status, 200, path);
        const doc = await response.json() as { issuer: string; authorization_endpoint: string };
        assert.equal(doc.issuer, ISSUER, path);
        assert.equal(doc.authorization_endpoint.startsWith(ISSUER), true, path);
      }
      const denied = await fetch(`${baseUrl}/.well-known/oauth-authorization-server`, { method: "POST" });
      assert.equal(denied.status, 405);
    });
  });
});

describe("isolamento de workspace", () => {
  it("usuário OAuth não lê outro workspace nem o padrão da conta de serviço", async () => {
    const db = fakeDb([WS_A]);
    let serviceCalls = 0;
    await withApp({
      verifyAccessToken: async () => ({ id: "user-a", email: "a@example.com" }),
      createUserClient: () => db.client,
      createServiceClient: async () => {
        serviceCalls += 1;
        throw new Error("OAuth não pode usar a conta de serviço");
      },
    }, async (baseUrl) => {
      const headers = { authorization: `Bearer ${userJwt()}` };
      const other = await postMcp(baseUrl, toolCall("search_contacts", {
        query: "ana",
        workspace_id: WS_B,
      }), headers);
      assert.equal(other.status, 200);
      const otherBody = await other.json() as { result?: { isError?: boolean; content?: { text: string }[] } };
      const otherText = otherBody.result?.content?.[0]?.text ?? "";
      assert.equal(otherBody.result?.isError, true);
      assert.match(otherText, /não autorizado/);
      assert.equal(otherText.includes("VAZOU"), false);
      assert.equal(db.executed.some((query) => query.table === "contacts"), false);

      const own = await postMcp(baseUrl, toolCall("search_contacts", { query: "ana" }), headers);
      const ownBody = await own.json() as { result?: { isError?: boolean; content?: { text: string }[] } };
      const ownText = ownBody.result?.content?.[0]?.text ?? "";
      assert.equal(ownBody.result?.isError, undefined, ownText);
      assert.match(ownText, /contato-do-workspace-autorizado/);
      assert.equal(ownText.includes("VAZOU"), false);
      const contactQueries = db.executed.filter((query) => query.table === "contacts");
      assert.equal(contactQueries.length, 1);
      assert.equal(contactQueries[0]?.filters["workspace_id"], WS_A);
      assert.notEqual(contactQueries[0]?.filters["workspace_id"], WS_SERVICE);
      assert.equal(serviceCalls, 0);
    });
  });

  it("usuário em mais de um workspace não recebe o padrão do servidor em silêncio", async () => {
    const db = fakeDb([WS_SERVICE, WS_A]);
    await withApp({
      verifyAccessToken: async () => ({ id: "user-a", email: "a@example.com" }),
      createUserClient: () => db.client,
    }, async (baseUrl) => {
      const response = await postMcp(
        baseUrl,
        toolCall("search_contacts", { query: "ana" }),
        { authorization: `Bearer ${userJwt()}` },
      );
      const body = await response.json() as { result?: { isError?: boolean; content?: { text: string }[] } };
      const text = body.result?.content?.[0]?.text ?? "";
      assert.equal(body.result?.isError, true);
      assert.match(text, /informe workspace_id/);
      assert.equal(db.executed.some((query) => query.table === "contacts"), false);
      assert.equal(text.includes("VAZOU"), false);
    });
  });

  it("Bearer estático não consulta workspace fora da conta de serviço", async () => {
    const db = fakeDb([WS_SERVICE]);
    await withApp({
      createServiceClient: async () => db.client,
      createUserClient: () => { throw new Error("Bearer não abre cliente de usuário"); },
    }, async (baseUrl) => {
      const response = await postMcp(
        baseUrl,
        toolCall("search_contacts", { query: "ana", workspace_id: WS_B }),
        { authorization: `Bearer ${BEARER}` },
      );
      const body = await response.json() as { result?: { isError?: boolean; content?: { text: string }[] } };
      const text = body.result?.content?.[0]?.text ?? "";
      assert.equal(body.result?.isError, true);
      assert.match(text, /não autorizado/);
      assert.equal(db.executed.some((query) => query.table === "contacts"), false);
      assert.equal(text.includes("VAZOU"), false);
    });
  });
});
