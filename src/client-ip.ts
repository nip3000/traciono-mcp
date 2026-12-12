import type { Config } from "./config.js";

const IPV4_PRIVATE: ReadonlyArray<readonly [string, number]> = [
  ["10.0.0.0", 8],
  ["172.16.0.0", 12],
  ["192.168.0.0", 16],
  ["127.0.0.0", 8],
];

export function normalizeIp(raw: string | undefined | null): string | null {
  if (!raw) return null;
  let ip = raw.trim().toLowerCase();
  if (!ip) return null;
  if (ip.startsWith("[") && ip.includes("]")) ip = ip.slice(1, ip.indexOf("]"));
  const zone = ip.indexOf("%");
  if (zone !== -1) ip = ip.slice(0, zone);
  if (ip.startsWith("::ffff:")) {
    const v4 = ip.slice("::ffff:".length);
    if (ipv4ToInt(v4) !== null) return v4;
  }
  return ip;
}

function ipv4ToInt(ip: string): number | null {
  const parts = ip.split(".");
  if (parts.length !== 4) return null;
  let value = 0;
  for (const part of parts) {
    if (!/^\d{1,3}$/.test(part)) return null;
    const octet = Number(part);
    if (octet > 255) return null;
    value = value * 256 + octet;
  }
  return value;
}

function ipv4InCidr(ip: number, base: string, bits: number): boolean {
  const network = ipv4ToInt(base);
  if (network === null || bits < 0 || bits > 32) return false;
  const mask = bits === 0 ? 0 : (0xffffffff << (32 - bits)) >>> 0;
  return ((ip >>> 0) & mask) === ((network >>> 0) & mask);
}

function isIpv4Trusted(ip: string, trustPrivate: boolean, extras: readonly string[]): boolean {
  const value = ipv4ToInt(ip);
  if (value === null) return false;
  if (ipv4InCidr(value, "127.0.0.0", 8)) return true;
  for (const extra of extras) {
    if (extra === ip) return true;
    const slash = extra.indexOf("/");
    if (slash === -1) continue;
    const bits = Number(extra.slice(slash + 1));
    if (ipv4InCidr(value, extra.slice(0, slash), bits)) return true;
  }
  if (!trustPrivate) return false;
  return IPV4_PRIVATE.some(([base, bits]) => ipv4InCidr(value, base, bits));
}

function isIpv6Private(ip: string): boolean {
  // fc00::/7 (ULA) e fe80::/10 (link-local), na forma que o Node emite.
  if (ip.startsWith("fc") || ip.startsWith("fd")) return true;
  return ip.startsWith("fe8") || ip.startsWith("fe9") || ip.startsWith("fea") || ip.startsWith("feb");
}

function isListedProxy(ip: string, extras: readonly string[]): boolean {
  if (extras.includes(ip)) return true;
  if (ip.includes(":")) return false;
  const value = ipv4ToInt(ip);
  if (value === null) return false;
  for (const extra of extras) {
    const slash = extra.indexOf("/");
    if (slash === -1) continue;
    const bits = Number(extra.slice(slash + 1));
    if (ipv4InCidr(value, extra.slice(0, slash), bits)) return true;
  }
  return false;
}

/**
 * Proxy de confiança. Loopback e a lista explícita valem em qualquer salto.
 * Rede privada só conta no peer imediato (gateway do Docker). Um IP privado
 * no X-Forwarded-For é cliente, não proxy — senão some da cota de rate limit.
 */
export function isTrustedProxy(
  ip: string,
  trustPrivate: boolean,
  extras: readonly string[],
  immediatePeer: boolean,
): boolean {
  if (isListedProxy(ip, extras)) return true;
  if (ip === "::1") return true;
  if (!ip.includes(":") && isIpv4Trusted(ip, false, [])) return true;
  if (!immediatePeer || !trustPrivate) return false;
  if (ip.includes(":")) return isIpv6Private(ip);
  return isIpv4Trusted(ip, true, []);
}

/**
 * IP do cliente. X-Forwarded-For só vale se o peer imediato for proxy confiável.
 * Com um proxy (Caddy), o cliente é o endereço mais à direita que não é proxy:
 * o cliente pode forjar o começo da lista, o Caddy acrescenta o IP real no fim.
 * O bloco do Caddy sobrescreve o cabeçalho, então em geral há um único IP.
 */
export function clientIp(
  remoteAddress: string | undefined,
  forwardedFor: string | undefined,
  options: Pick<Config, "trustProxyPrivate" | "trustedProxies">,
): string {
  const peer = normalizeIp(remoteAddress) ?? "unknown";
  const trusted = (ip: string, immediatePeer: boolean) =>
    isTrustedProxy(ip, options.trustProxyPrivate, options.trustedProxies, immediatePeer);
  if (!trusted(peer, true)) return peer;
  if (!forwardedFor) return peer;
  const hops = forwardedFor.split(",").map((part) => normalizeIp(part)).filter((part): part is string => !!part);
  const chain = [...hops, peer];
  for (let i = chain.length - 1; i >= 0; i--) {
    const hop = chain[i]!;
    if (!trusted(hop, i === chain.length - 1)) return hop;
  }
  return peer;
}
