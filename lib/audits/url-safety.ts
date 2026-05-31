import { lookup } from "node:dns/promises";
import type { LookupAddress } from "node:dns";
import net from "node:net";
import { AuditApiError } from "./errors";

const blockedHostnames = new Set([
  "localhost",
  "0.0.0.0",
  "127.0.0.1",
  "::1",
  "[::1]",
  "metadata.google.internal"
]);

function isPrivateIpv4(address: string) {
  const parts = address.split(".").map(Number);
  if (parts.length !== 4 || parts.some((part) => Number.isNaN(part))) return true;
  const [a, b] = parts;

  return (
    a === 0 ||
    a === 10 ||
    a === 127 ||
    (a === 169 && b === 254) ||
    (a === 172 && b >= 16 && b <= 31) ||
    (a === 192 && b === 168) ||
    (a === 100 && b >= 64 && b <= 127) ||
    a >= 224
  );
}

function isPrivateIpv6(address: string) {
  const normalized = address.toLowerCase();
  return (
    normalized === "::1" ||
    normalized === "::" ||
    normalized.startsWith("fc") ||
    normalized.startsWith("fd") ||
    normalized.startsWith("fe80") ||
    normalized.startsWith("::ffff:127.") ||
    normalized.startsWith("::ffff:10.") ||
    normalized.startsWith("::ffff:192.168.") ||
    normalized.startsWith("::ffff:172.") ||
    normalized.startsWith("::ffff:169.254.")
  );
}

function isUnsafeIp(address: string) {
  const family = net.isIP(address);
  if (family === 4) return isPrivateIpv4(address);
  if (family === 6) return isPrivateIpv6(address);
  return true;
}

export function normalizeAuditUrl(input: string) {
  const trimmed = input.trim();
  if (!trimmed) {
    throw new AuditApiError("INVALID_URL", "Add a website URL before running an audit.");
  }

  const withProtocol = /^[a-z][a-z0-9+.-]*:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  let url: URL;
  try {
    url = new URL(withProtocol);
  } catch {
    throw new AuditApiError("INVALID_URL", "Enter a valid public website URL.");
  }

  url.hash = "";
  if (url.pathname === "") url.pathname = "/";
  return url.toString();
}

export async function assertSafePublicUrl(urlValue: string) {
  const url = new URL(normalizeAuditUrl(urlValue));

  if (!["http:", "https:"].includes(url.protocol)) {
    throw new AuditApiError("UNSAFE_URL_BLOCKED", "Only public http:// or https:// website URLs can be audited.");
  }

  if (url.username || url.password) {
    throw new AuditApiError("UNSAFE_URL_BLOCKED", "Website audit URLs cannot contain credentials.");
  }

  const hostname = url.hostname.toLowerCase();
  if (
    blockedHostnames.has(hostname) ||
    hostname.endsWith(".home") ||
    hostname.endsWith(".localhost") ||
    hostname.endsWith(".local") ||
    hostname.endsWith(".internal") ||
    hostname.endsWith(".lan") ||
    hostname.endsWith(".test") ||
    !hostname.includes(".")
  ) {
    throw new AuditApiError("UNSAFE_URL_BLOCKED", "Private, local, and internal hostnames cannot be audited.");
  }

  if (net.isIP(hostname) && isUnsafeIp(hostname)) {
    throw new AuditApiError("UNSAFE_URL_BLOCKED", "Private, local, and reserved IP addresses cannot be audited.");
  }

  let addresses: LookupAddress[];
  try {
    addresses = await lookup(hostname, { all: true, verbatim: true });
  } catch {
    throw new AuditApiError("INVALID_URL", "This URL could not be resolved.");
  }

  if (addresses.length === 0 || addresses.some((address) => isUnsafeIp(address.address))) {
    throw new AuditApiError("UNSAFE_URL_BLOCKED", "This URL resolves to a private or unsafe network address.");
  }

  return url.toString();
}

export function sameOriginLink(baseUrl: string, href: string) {
  try {
    const next = new URL(href, baseUrl);
    if (!["http:", "https:"].includes(next.protocol)) return null;
    const base = new URL(baseUrl);
    return next.origin === base.origin ? next.toString() : null;
  } catch {
    return null;
  }
}
