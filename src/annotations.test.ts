import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { InMemoryTransport } from "@modelcontextprotocol/sdk/inMemory.js";
import { buildMcpServer } from "./mcp.js";

describe("anotações das ferramentas", () => {
  it("marca as 20 ferramentas como somente leitura", async () => {
    const server = buildMcpServer();
    const [clientTransport, serverTransport] = InMemoryTransport.createLinkedPair();
    await server.connect(serverTransport);
    const client = new Client({ name: "teste", version: "0" });
    await client.connect(clientTransport);
    try {
      const listed = await client.listTools();
      assert.equal(listed.tools.length, 20);
      for (const tool of listed.tools) {
        assert.equal(tool.annotations?.readOnlyHint, true, tool.name);
        assert.equal(tool.annotations?.destructiveHint, false, tool.name);
      }
    } finally {
      await client.close();
      await server.close();
    }
  });
});
