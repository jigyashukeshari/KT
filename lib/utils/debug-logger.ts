type LogLevel = "debug" | "info" | "warn" | "error";

type DebugPayload = Record<string, unknown> | undefined;

function normalizeDebugValue(value?: string): boolean {
  if (!value) return false;
  return ["1", "true", "yes", "on", "enabled"].includes(value.toLowerCase());
}

export function isDebugEnabled(): boolean {
  return normalizeDebugValue(process.env.DEBUG_MODE) || normalizeDebugValue(process.env.NEXT_PUBLIC_DEBUG_MODE);
    // return true; // Force enable for testing, replace with above line in production
}

function safeJson(payload: DebugPayload): string {
  if (!payload) return "";
  try {
    return JSON.stringify(payload);
  } catch {
    return "[unserializable-payload]";
  }
}

function writeLog(level: LogLevel, scope: string, event: string, payload?: DebugPayload): void {
  if (!isDebugEnabled()) return;

  const timestamp = new Date().toISOString();
  const base = `[DEBUG][${timestamp}][${scope}] ${event}`;
  const payloadText = safeJson(payload);

  if (level === "error") {
    console.error(payloadText ? `${base} ${payloadText}` : base);
    return;
  }

  if (level === "warn") {
    console.warn(payloadText ? `${base} ${payloadText}` : base);
    return;
  }

  if (level === "info") {
    console.info(payloadText ? `${base} ${payloadText}` : base);
    return;
  }

  console.log(payloadText ? `${base} ${payloadText}` : base);
}

export function logDebug(scope: string, event: string, payload?: DebugPayload): void {
  writeLog("debug", scope, event, payload);
}

export function logInfo(scope: string, event: string, payload?: DebugPayload): void {
  writeLog("info", scope, event, payload);
}

export function logWarn(scope: string, event: string, payload?: DebugPayload): void {
  writeLog("warn", scope, event, payload);
}

export function logError(
  scope: string,
  event: string,
  error: unknown,
  payload?: DebugPayload,
): void {
  const errorPayload = {
    ...payload,
    errorMessage: error instanceof Error ? error.message : String(error),
    errorStack: error instanceof Error ? error.stack : undefined,
  };
  writeLog("error", scope, event, errorPayload);
}
