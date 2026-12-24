import { getRunContext } from "@auaust/extendo";

import { createClaudeHost, createCommandHost } from "#metalbrain/commands";
import { createSourceProvider } from "#tools/metalbrain";
import { gateAgentStop } from "#workflows/gate";

/**
 * Metalbrain's hosts over engrenage's projects, found as its executable does.
 *
 * @effectful
 */
export function createEngrenageHosts() {
  const provider = createSourceProvider({ checkStop: gateAgentStop });

  return {
    provider,
    commandHost: createCommandHost(provider, () => getRunContext().reporter),
    claudeHost: createClaudeHost(provider),
  };
}
