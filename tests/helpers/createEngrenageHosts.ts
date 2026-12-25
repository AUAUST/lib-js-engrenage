import { createClaudeHost } from "#metalbrain/commands";
import { createSourceProvider } from "#tools/metalbrain";

/**
 * Metalbrain's hosts over engrenage's projects, found as its executable does.
 *
 * @effectful
 */
export function createEngrenageHosts() {
  return { claudeHost: createClaudeHost(createSourceProvider()) };
}
