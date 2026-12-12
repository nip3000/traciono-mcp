import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { describe, it } from "node:test";
import { WorkspaceAccessError, pickWorkspace } from "./workspace-access.js";
import { WS_A, WS_B, WS_SERVICE } from "./test-helpers.js";

describe("pickWorkspace", () => {
  it("usuário OAuth de um workspace não herda o padrão da conta de serviço", () => {
    const chosen = pickWorkspace({
      requested: undefined,
      allowed: [WS_A],
      mode: "user",
      serviceDefault: WS_SERVICE,
    });
    assert.equal(chosen, WS_A);
    assert.notEqual(chosen, WS_SERVICE);
  });

  it("usuário com vários workspaces não cai no workspace padrão do servidor", () => {
    assert.throws(
      () => pickWorkspace({
        requested: undefined,
        allowed: [WS_SERVICE, WS_A],
        mode: "user",
        serviceDefault: WS_SERVICE,
      }),
      (err: unknown) => err instanceof WorkspaceAccessError && /informe workspace_id/.test(err.message),
    );
  });

  it("recusa workspace de outro tenant antes de qualquer consulta", () => {
    assert.throws(
      () => pickWorkspace({
        requested: WS_B,
        allowed: [WS_A],
        mode: "user",
        serviceDefault: WS_SERVICE,
      }),
      (err: unknown) => {
        assert.ok(err instanceof WorkspaceAccessError);
        assert.match(err.message, /não autorizado/);
        assert.equal(err.message.includes(WS_B), false);
        return true;
      },
    );
  });

  it("conta de serviço só usa o padrão se for membro, e recusa os demais", () => {
    assert.equal(pickWorkspace({
      requested: undefined,
      allowed: [WS_SERVICE, WS_A],
      mode: "service",
      serviceDefault: WS_SERVICE,
    }), WS_SERVICE);
    assert.throws(
      () => pickWorkspace({
        requested: WS_B,
        allowed: [WS_SERVICE],
        mode: "service",
        serviceDefault: WS_SERVICE,
      }),
      WorkspaceAccessError,
    );
    assert.throws(
      () => pickWorkspace({
        requested: undefined,
        allowed: [WS_A],
        mode: "service",
        serviceDefault: WS_SERVICE,
      }),
      WorkspaceAccessError,
    );
  });
});

describe("ferramentas", () => {
  it("resolve o workspace antes de consultar as tabelas", () => {
    const src = readFileSync(new URL("./tools.ts", import.meta.url), "utf8");
    const calls = src.split("\n").filter((line) => line.includes("workspaceOf(") && !line.includes("function workspaceOf"));
    assert.equal(calls.length, 17);
    assert.equal(src.includes('.eq("workspace_id", a.workspace_id'), false);
    assert.equal(src.includes("resolveWorkspaceId(a.workspace_id"), false);
  });
});
