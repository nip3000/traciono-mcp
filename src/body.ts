import type { IncomingMessage } from "node:http";

export class HttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
    this.name = "HttpError";
  }
}

export async function readLimitedBytes(
  stream: AsyncIterable<Buffer | Uint8Array | string>,
  maxBytes: number,
  declaredLength?: number,
): Promise<Buffer> {
  if (declaredLength !== undefined && declaredLength > maxBytes) {
    throw new HttpError(413, "payload_too_large");
  }
  const chunks: Buffer[] = [];
  let size = 0;
  for await (const chunk of stream) {
    const buf = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
    size += buf.length;
    if (size > maxBytes) throw new HttpError(413, "payload_too_large");
    chunks.push(buf);
  }
  return Buffer.concat(chunks);
}

export function declaredContentLength(req: IncomingMessage): number | undefined {
  const raw = req.headers["content-length"];
  if (typeof raw !== "string" || !/^\d+$/.test(raw)) return undefined;
  return Number(raw);
}

export function parseJsonBody(buf: Buffer): unknown {
  if (buf.length === 0) throw new HttpError(400, "json_invalido");
  try {
    return JSON.parse(buf.toString("utf8")) as unknown;
  } catch {
    throw new HttpError(400, "json_invalido");
  }
}
