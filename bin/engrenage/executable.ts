#!/usr/bin/env node

import { launch } from "@auaust/extendo/launch";

import packageJson from "#package.json" with { type: "json" };

await launch(async () => {
  const { loadEngrenageProgram } = await import("#workflows/cli");

  return loadEngrenageProgram("engrenage", import.meta.url, async () => {
    const [
      { default: root },
      { linkCommand },
      { defaultExtensions },
      { version },
    ] = await Promise.all([
      import("#bin/engrenage"),
      import("#tools/pnpm/constants"),
      import("@auaust/extendo/extensions"),
      import("@auaust/extendo/version"),
    ]);

    return {
      root,
      extensions: [...defaultExtensions, version(packageJson.version)],
      linkManagement: [[linkCommand]],
    };
  });
});
