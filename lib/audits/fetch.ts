import { assertSafePublicUrl } from "./url-safety";
import { AuditApiError } from "./errors";

export const auditUserAgent = "LaunchForgeAuditBot/1.0 (+https://launchforge.local)";

export type BoundedFetchResult = {
  url: string;
  status: number;
  ok: boolean;
  contentType: string;
  text: string;
  responseTimeMs: number;
  redirects: string[];
};

const defaultTimeoutMs = 10000;
const defaultMaxBytes = 1_500_000;
const defaultMaxRedirects = 4;
const htmlContentTypes = ["text/html", "application/xhtml+xml", "text/plain", "application/xml", "text/xml"];

async function readLimitedText(response: Response, maxBytes: number) {
  const reader = response.body?.getReader();
  if (!reader) {
    const text = await response.text();
    return text.slice(0, maxBytes);
  }

  const chunks: Uint8Array[] = [];
  let total = 0;

  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    if (!value) continue;

    total += value.byteLength;
    if (total > maxBytes) {
      await reader.cancel();
      throw new Error("The website response was too large to audit safely.");
    }
    chunks.push(value);
  }

  return new TextDecoder().decode(Buffer.concat(chunks));
}

export async function boundedFetch(
  inputUrl: string,
  {
    timeoutMs = defaultTimeoutMs,
    maxBytes = defaultMaxBytes,
    maxRedirects = defaultMaxRedirects
  }: {
    timeoutMs?: number;
    maxBytes?: number;
    maxRedirects?: number;
  } = {}
): Promise<BoundedFetchResult> {
  let currentUrl = await assertSafePublicUrl(inputUrl);
  const redirects: string[] = [];
  const started = Date.now();

  for (let redirectCount = 0; redirectCount <= maxRedirects; redirectCount += 1) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    let response: Response;
    try {
      response = await fetch(currentUrl, {
        headers: {
          "user-agent": auditUserAgent,
          accept: "text/html,application/xhtml+xml,text/plain;q=0.8,*/*;q=0.5"
        },
        redirect: "manual",
        signal: controller.signal
      });
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        throw new AuditApiError("AUDIT_TIMEOUT", "The website took too long to respond.");
      }
      throw new AuditApiError("WEBSITE_UNREACHABLE", "LaunchForge could not reach this website safely.");
    } finally {
      clearTimeout(timeout);
    }

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get("location");
      if (!location) {
        throw new AuditApiError("UNSAFE_URL_BLOCKED", "The website redirected without a valid location.");
      }

      const nextUrl = new URL(location, currentUrl).toString();
      currentUrl = await assertSafePublicUrl(nextUrl);
      redirects.push(currentUrl);
      continue;
    }

    const contentType = response.headers.get("content-type") || "";
    const contentTypeAllowed = !contentType || htmlContentTypes.some((allowed) => contentType.toLowerCase().includes(allowed));
    if (!contentTypeAllowed) {
      throw new AuditApiError("AUDIT_FAILED", "The homepage did not return an HTML-like response.");
    }

    const text = await readLimitedText(response, maxBytes);
    return {
      url: currentUrl,
      status: response.status,
      ok: response.ok,
      contentType,
      text,
      responseTimeMs: Date.now() - started,
      redirects
    };
  }

  throw new AuditApiError("UNSAFE_URL_BLOCKED", "The website redirected too many times to audit safely.");
}
