#!/usr/bin/env node

import { launch } from "@auaust/extendo/launch";

// @debt a hook whose program fails to load exits 1 instead of failing open with a message, since the failure handler runs only once the program loads
await launch(async () => {
  const { loadEngrenageProgram } = await import("#workflows/cli");

  return loadEngrenageProgram("metalbrain", import.meta.url, async () => {
    const { createMetalbrain, reportFailure } = await import("#bin/metalbrain");

    const root = createMetalbrain({
      async loadProvider() {
        const {
          createSourceProvider,
        } = await import("#tools/metalbrain/adapters/createSourceProvider.ts");

        return createSourceProvider({
          async checkStop(directory, run) {
            const { gateAgentStop } = await import("#workflows/gate");

            return gateAgentStop(directory, run);
          },
        });
      },
    });

    return {
      root,
      onError: reportFailure,
      async resolveDebug(context) {
        const { loadConfig } = await import("#metalbrain/config");

        if ((await loadConfig(process.cwd(), context)) !== undefined) {
          return;
        }

        const { resolveRunDebug } = await import("#tools/extendo");

        await resolveRunDebug(context);
      },
    };
  });
});
