import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  createAuthorizationServerMetadata,
  fallbackAuthorizationServerMetadata,
  protectedResourceMetadata,
  upstreamMetadataUrl,
  wwwAuthenticate,
} from "./oauth.js";
import { ISSUER, PUBLIC_URL } from "./test-helpers.js";

describe("metadados OAuth", () => {
  it("aponta o recurso para o Supabase canônico, não para este host", () => {
    const doc = protectedResourceMetadata(PUBLIC_URL, ISSUER);
    assert.equal(doc.resource, `${PUBLIC_URL}/mcp`);
    assert.deepEqual(doc.authorization_servers, [ISSUER]);
    assert.equal(doc.authorization_servers.some((server) => server.includes("parziasoft")), false);
    const challenge = wwwAuthenticate(PUBLIC_URL);
    assert.match(challenge, /resource_metadata="https:\/\/mcp-traciono\.parziasoft\.com\.br\/\.well-known\/oauth-protected-resource\/mcp"/);
    assert.match(challenge, /error="invalid_token"/);
  });

  it("busca a descoberta no caminho do issuer e cai no documento local se falhar", async () => {
    assert.equal(
      upstreamMetadataUrl("oauth-authorization-server", ISSUER),
      "https://nwwcrxdprxiyyfseodjw.supabase.co/.well-known/oauth-authorization-server/auth/v1",
    );
    assert.equal(
      upstreamMetadataUrl("openid-configuration", ISSUER),
      `${ISSUER}/.well-known/openid-configuration`,
    );
    const load = createAuthorizationServerMetadata(ISSUER, async () => {
      throw new Error("offline");
    });
    const body = await load("oauth-authorization-server");
    assert.equal(body["issuer"], ISSUER);
    assert.equal(body["authorization_endpoint"], fallbackAuthorizationServerMetadata(ISSUER).authorization_endpoint);
    assert.equal(String(body["authorization_endpoint"]).includes("parziasoft"), false);
  });

  it("descarta metadados cujo issuer não é o do projeto", async () => {
    const load = createAuthorizationServerMetadata(ISSUER, async () => new Response(JSON.stringify({
      issuer: "https://evil.example/auth/v1",
      authorization_endpoint: "https://evil.example/authorize",
    }), { status: 200 }));
    const body = await load("openid-configuration");
    assert.equal(body["issuer"], ISSUER);
    assert.equal(String(body["authorization_endpoint"]).includes("evil"), false);
  });

  it("repassa o JSON do Supabase quando o issuer confere", async () => {
    const load = createAuthorizationServerMetadata(ISSUER, async () => new Response(JSON.stringify({
      issuer: ISSUER,
      authorization_endpoint: `${ISSUER}/oauth/authorize`,
      marker: "upstream",
    }), { status: 200 }));
    const body = await load("oauth-authorization-server");
    assert.equal(body["marker"], "upstream");
  });
});
