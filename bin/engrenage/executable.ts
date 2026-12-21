#!/usr/bin/env node

import { launch } from "#nexus/defaults/launch";

await launch(async () => {
  const { loadEngrenageProgram } = await import("#workflows/cli");

  return loadEngrenageProgram("engrenage", import.meta.url, async () => {
    const [{ default: root }, { linkCommand }] = await Promise.all([
      import("#bin/engrenage"),
      import("#tools/pnpm/constants"),
    ]);

    return { root, linkManagement: [[linkCommand]] };
  });
});
