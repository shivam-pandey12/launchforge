export type ServerLogCategory =
  | "auth"
  | "billing"
  | "audit"
  | "dispatch"
  | "analytics"
  | "admin"
  | "team"
  | "public"
  | "system";

export type ServerLogLevel = "info" | "warn" | "error";

const sensitiveKeyPattern = /(token|secret|key|password|signature|private|credential|cookie|authorization)/i;

function sanitizeValue(value: unknown): unknown {
  if (value == null) return value;

  if (typeof value === "string") {
    return value.length > 320 ? `${value.slice(0, 320)}...` : value;
  }

  if (typeof value === "number" || typeof value === "boolean") {
    return value;
  }

  if (Array.isArray(value)) {
    return value.slice(0, 20).map(sanitizeValue);
  }

  if (typeof value === "object") {
    return sanitizeLogMetadata(value as Record<string, unknown>);
  }

  return String(value);
}

export function sanitizeLogMetadata(metadata: Record<string, unknown> = {}) {
  return Object.entries(metadata).reduce<Record<string, unknown>>((safe, [key, value]) => {
    safe[key] = sensitiveKeyPattern.test(key) ? "[redacted]" : sanitizeValue(value);
    return safe;
  }, {});
}

export function logServerEvent(
  category: ServerLogCategory,
  level: ServerLogLevel,
  message: string,
  metadata: Record<string, unknown> = {}
) {
  const entry = {
    timestamp: new Date().toISOString(),
    category,
    level,
    message,
    metadata: sanitizeLogMetadata(metadata)
  };

  if (level === "error") {
    console.error(JSON.stringify(entry));
    return;
  }

  if (level === "warn") {
    console.warn(JSON.stringify(entry));
    return;
  }

  console.info(JSON.stringify(entry));
}

export function logServerError(
  category: ServerLogCategory,
  message: string,
  error: unknown,
  metadata: Record<string, unknown> = {}
) {
  const errorMetadata =
    error instanceof Error
      ? {
          errorName: error.name,
          errorMessage: error.message
        }
      : {
          errorMessage: String(error)
        };

  logServerEvent(category, "error", message, {
    ...metadata,
    ...errorMetadata
  });
}
