import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { clientIp } from "./client-ip.js";

const open = { trustProxyPrivate: true, trustedProxies: [] as string[] };
const closed = { trustProxyPrivate: false, trustedProxies: [] as string[] };

describe("clientIp", () => {
  it("ignora X-Forwarded-For quando o peer não é proxy", () => {
    assert.equal(clientIp("203.0.113.5", "1.2.3.4", open), "203.0.113.5");
  });

  it("atrás do loopback, usa o IP real e não o prefixo forjado", () => {
    assert.equal(clientIp("127.0.0.1", "198.51.100.9, 203.0.113.8", open), "203.0.113.8");
    assert.equal(clientIp("::ffff:127.0.0.1", "203.0.113.8", open), "203.0.113.8");
  });

  it("atrás do gateway Docker, honra o cabeçalho e preserva cliente de rede privada", () => {
    assert.equal(clientIp("172.18.0.1", "203.0.113.8", open), "203.0.113.8");
    assert.equal(clientIp("172.18.0.1", "10.1.2.3", open), "10.1.2.3");
  });

  it("sem TRUST_PROXY_PRIVATE, rede privada só entra se estiver na lista", () => {
    assert.equal(clientIp("172.18.0.1", "203.0.113.8", closed), "172.18.0.1");
    assert.equal(
      clientIp("172.18.0.1", "203.0.113.8", { trustProxyPrivate: false, trustedProxies: ["172.18.0.1"] }),
      "203.0.113.8",
    );
  });
});
