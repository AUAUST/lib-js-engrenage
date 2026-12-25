import { getRunContext } from "@auaust/extendo";
import type { Reporter } from "@auaust/extendo/reports";

import {
  createClaudeHost,
  createCommandHost,
  createConfigProvider,
} from "#metalbrain/commands";
import { refuseFallback } from "#tests/helpers/refuseFallback.ts";

/**
 * Metalbrain's hosts over the projects its own config states, any other failing,
 * reporting to the program running unless `getReporter` names another.
 *
 * @effectful
 */
export function createOwnHosts(
  getReporter: () => Reporter = () => getRunContext().reporter,
) {
  const provider = createConfigProvider({
    loadFallback: refuseFallback,
    getReporter,
  });

  return {
    commandHost: createCommandHost(provider, getReporter),
    claudeHost: createClaudeHost(provider),
  };
}
