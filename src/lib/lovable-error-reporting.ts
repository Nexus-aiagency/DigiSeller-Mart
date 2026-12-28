export type ErrorReportContext = {
  boundary?: string;
  [key: string]: unknown;
};

/**
 * Local error reporting utility replacing the missing Lovable telemetry module.
 * Logs structured error details without sending data to external third-party services.
 */
export function reportLovableError(error: unknown, context?: ErrorReportContext): void {
  const message = error instanceof Error ? error.message : String(error);
  console.error("[DigiSellerMart Error]", {
    message,
    boundary: context?.boundary ?? "unknown",
    context,
  });
}
