#!/usr/bin/env node

import { launch } from "#nexus/cli/launch";

await launch(async () => {
  const { loadEngrenageProgram } = await import("#workflows/cli");

  return loadEngrenageProgram("engrenage", import.meta.url, async () => {
    const { default: root } = await import("#bin/engrenage");

    return { root };
  });
});
