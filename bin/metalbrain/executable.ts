#!/usr/bin/env node

import { pathToFileURL } from "node:url";

import { launch } from "@auaust/extendo/launch";

// @debt a hook whose program fails to load exits 1 instead of failing open with a message, since the failure handler runs only once the program loads
await launch(async () => {
  const { locateDeclaredProgram } = await import("#tools/metalbrain/package");

  const declared = await locateDeclaredProgram(process.cwd());

  if (declared !== undefined) {
    return void (await import(pathToFileURL(declared).href));
  }

  const { loadEngrenageProgram } = await import("#workflows/cli");

  return loadEngrenageProgram("metalbrain", import.meta.url, async () => {
    const { createMetalbrain, reportFailure } = await import("#bin/metalbrain");

    const root = createMetalbrain({
      async loadProvider() {
        const {
          createSourceProvider,
        } = await import("#tools/metalbrain/adapters/createSourceProvider.ts");

        return createSourceProvider();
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
