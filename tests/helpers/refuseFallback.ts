import type { SourceProvider } from "#metalbrain/commands";

/**
 * Stands for a host's provider where a test runs on metalbrain's own config
 * alone, failing for a project without one.
 */
export function refuseFallback(): Promise<SourceProvider> {
  return Promise.reject(
    new Error("The project holds no config of metalbrain's own"),
  );
}
