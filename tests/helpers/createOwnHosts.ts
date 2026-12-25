import { getRunContext } from "@auaust/extendo";

import {
  createClaudeHost,
  createCommandHost,
  createConfigProvider,
} from "#metalbrain/commands";
import { refuseFallback } from "#tests/helpers/refuseFallback.ts";

/**
 * Metalbrain's hosts over the projects its own config states, any other failing.
 *
 * @effectful
 */
export function createOwnHosts() {
  const provider = createConfigProvider({
    loadFallback: refuseFallback,
    getReporter() {
      return getRunContext().reporter;
    },
  });

  return {
    commandHost: createCommandHost(provider, () => getRunContext().reporter),
    claudeHost: createClaudeHost(provider),
  };
}
