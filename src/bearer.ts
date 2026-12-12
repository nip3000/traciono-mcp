import { timingSafeEqual } from "node:crypto";

const MAX_AUTHORIZATION_CHARS = 16_384;

/** Compara o Bearer estático sem vazar o segredo no tempo da comparação. */
export function bearerTokenMatches(authorization: string | undefined, expected: string): boolean {
  if (!authorization || !expected || authorization.length > MAX_AUTHORIZATION_CHARS) return false;
  const match = /^Bearer\s+(\S+)\s*$/i.exec(authorization.trim());
  const presented = match?.[1] ?? "";
  const got = Buffer.from(presented);
  const want = Buffer.from(expected);
  if (got.length !== want.length) {
    timingSafeEqual(want, want);
    return false;
  }
  return timingSafeEqual(got, want);
}
