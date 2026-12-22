declare global {
  interface Window {
    __octaEvents?: {
      track?: (event: string, properties?: Record<string, unknown>) => string | null;
      captureException?: (error: unknown, context: Record<string, unknown>) => void;
    };
  }
}

export function reportOctaError(error: unknown, context: Record<string, unknown> = {}) {
  if (typeof window !== "undefined") window.__octaEvents?.captureException?.(error, context);
}
