#!/usr/bin/env node

import { launch } from "#nexus/cli/launch/index.ts";

await launch(async () => {
  const { loadEngrenageProgram } = await import("#workflows/cli/index.ts");

  return loadEngrenageProgram("engrenage", import.meta.url, async () => {
    const { default: root } = await import("#bin/engrenage/index.ts");

    return { root };
  });
});
