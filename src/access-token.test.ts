import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { verifyAccessToken } from "./access-token.js";
import { ISSUER, unsignedJwt } from "./test-helpers.js";

const now = () => 1_700_000_000_000;
const exp = 1_700_000_000 + 3600;

function user(id = "user-1") {
  return { id, email: "pessoa@example.com" };
}

describe("verifyAccessToken", () => {
  it("aceita JWT de usuário do issuer e confere a assinatura no getUser", async () => {
    let seen = "";
    const token = unsignedJwt({ iss: ISSUER, role: "authenticated", exp, sub: "user-1" });
    const verified = await verifyAccessToken(token, {
      issuer: ISSUER,
      now,
      getUser: async (got) => {
        seen = got;
        return user();
      },
    });
    assert.equal(seen, token);
    assert.deepEqual(verified, user());
  });

  it("rejeita issuer de outro projeto sem chamar o Auth", async () => {
    const token = unsignedJwt({
      iss: "https://outroprojeto.supabase.co/auth/v1",
      role: "authenticated",
      exp,
    });
    const verified = await verifyAccessToken(token, {
      issuer: ISSUER,
      now,
      getUser: async () => { throw new Error("não deveria chamar getUser"); },
    });
    assert.equal(verified, null);
  });

  it("rejeita service_role e anon antes do Auth", async () => {
    for (const role of ["service_role", "anon"]) {
      const token = unsignedJwt({ iss: ISSUER, role, exp });
      const verified = await verifyAccessToken(token, {
        issuer: ISSUER,
        now,
        getUser: async () => { throw new Error(`não deveria aceitar ${role}`); },
      });
      assert.equal(verified, null);
    }
  });

  it("rejeita token expirado e alg none", async () => {
    const expired = unsignedJwt({ iss: ISSUER, role: "authenticated", exp: 1_700_000_000 - 120 });
    const none = unsignedJwt({ iss: ISSUER, role: "authenticated", exp }, { alg: "none", typ: "JWT" });
    for (const token of [expired, none]) {
      const verified = await verifyAccessToken(token, {
        issuer: ISSUER,
        now,
        getUser: async () => { throw new Error("não deveria chamar getUser"); },
      });
      assert.equal(verified, null);
    }
  });

  it("trata getUser recusando o token como não autenticado", async () => {
    const token = unsignedJwt({ iss: ISSUER, role: "authenticated", exp });
    const verified = await verifyAccessToken(token, {
      issuer: ISSUER,
      now,
      getUser: async () => null,
    });
    assert.equal(verified, null);
  });
});
