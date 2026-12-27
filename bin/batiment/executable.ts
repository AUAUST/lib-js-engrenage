#!/usr/bin/env node

import { launch } from "@auaust/extendo/launch";
import { awaitAll } from "@auaust/toolkit/async";

await launch(async () => {
  const { loadEngrenageProgram } = await import("#workflows/cli");

  return loadEngrenageProgram("batiment", import.meta.url, async () => {
    const { createBatiment } = await import("#bin/batiment");

    return {
      root: createBatiment(async () => {
        const [{ createCommandHost }, { loadRunConfig }] = await awaitAll([
          import("#project/structure"),
          import("#tools/extendo"),
        ]);

        return createCommandHost(await loadRunConfig());
      }),
    };
  });
});
