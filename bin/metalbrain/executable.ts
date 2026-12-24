#!/usr/bin/env node

import { launch } from "@auaust/extendo/launch";

// @debt a hook whose program fails to load exits 1 instead of failing open with a message, since the failure handler runs only once the program loads
await launch(async () => {
  const { loadEngrenageProgram } = await import("#workflows/cli");

  return loadEngrenageProgram("metalbrain", import.meta.url, async () => {
    const { createMetalbrain, reportFailure } = await import("#bin/metalbrain");

    const root = createMetalbrain({
      async loadCommands() {
        const {
          commandHost,
        } = await import("#tools/metalbrain/adapters/commandHost.ts");

        return commandHost;
      },
      hooks: {
        async loadClaude() {
          const {
            claudeHost,
          } = await import("#tools/metalbrain/adapters/claudeHost.ts");

          return claudeHost;
        },
        stopGate: {
          async checkStop(directory, run) {
            const { gateAgentStop } = await import("#workflows/gate");

            return gateAgentStop(directory, run);
          },
        },
      },
    });

    return {
      root,
      onError: reportFailure,
    };
  });
});
