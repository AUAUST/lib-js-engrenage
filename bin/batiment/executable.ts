#!/usr/bin/env node

import { launch } from "#nexus/defaults/launch";

// @debt runs through engrenage's program loader, reading engrenage's config, until a split CLI finds its host (BL-efac74)
await launch(async () => {
  const { loadEngrenageProgram } = await import("#workflows/cli");

  return loadEngrenageProgram("batiment", import.meta.url, async () => {
    const { default: root } = await import("#bin/batiment");

    return { root };
  });
});
