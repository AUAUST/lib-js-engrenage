import { createMetalbrain } from "#bin/metalbrain";
import { claudeHost, commandHost } from "#tools/metalbrain";
import { gateAgentStop } from "#workflows/gate";

/**
 * The `metalbrain` program over engrenage's hosts, as its executable binds it.
 */
export function bindMetalbrain() {
  return createMetalbrain({
    loadCommands: () => Promise.resolve(commandHost),
    hooks: {
      loadClaude: () => Promise.resolve(claudeHost),
      stopGate: { checkStop: gateAgentStop },
    },
  });
}
