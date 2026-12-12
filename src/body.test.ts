import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { HttpError, readLimitedBytes } from "./body.js";

async function* chunks(parts: string[]): AsyncGenerator<string> {
  for (const part of parts) yield part;
}

describe("readLimitedBytes", () => {
  it("recusa corpo maior que o limite, com ou sem Content-Length", async () => {
    await assert.rejects(
      () => readLimitedBytes(chunks(["abcdef"]), 4),
      (err: unknown) => err instanceof HttpError && err.status === 413,
    );
    await assert.rejects(
      () => readLimitedBytes(chunks(["ok"]), 4, 99),
      (err: unknown) => err instanceof HttpError && err.status === 413,
    );
  });
});
