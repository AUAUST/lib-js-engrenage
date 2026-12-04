#!/usr/bin/env node

import { launch } from "#nexus/cli/launch/index.ts";

// @debt a hook whose program fails to load exits 1 instead of failing open with a message, since the failure handler runs only once the program loads
await launch(async () => {
  const { loadEngrenageProgram } = await import("#workflows/cli/index.ts");

  return loadEngrenageProgram("metalbrain", import.meta.url, async () => {
    const [
      { default: metalbrain },
      { default: hook },
      { dataEntry, lineEntry },
    ] = await Promise.all([
      import("#bin/metalbrain/index.ts"),
      import("#bin/metalbrain/hook/index.ts"),
      import("#nexus/reports/index.ts"),
    ]);

    return {
      root: metalbrain,
      async onError(error, { args, path, reporter, report }) {
        if (path?.[0] !== hook.name) {
          await report();

          const [group, command, name] = path ?? [];

          if (
            group !== "planning" ||
            command !== "issue" ||
            name === undefined
          ) {
            return;
          }

          const { explainIssueBypass } = await import("#tools/github/index.ts");

          const bypass = explainIssueBypass(name, error);

          if (bypass !== undefined) {
            reporter.log(bypass);
          }

          return;
        }

        const {
          toFailOpenOutput,
        } = await import("#metalbrain/runtimes/hooks/index.ts");

        const output = toFailOpenOutput([metalbrain.name, ...args], error);

        reporter.log(dataEntry(output, [lineEntry(output.systemMessage)]));
      },
    };
  });
});
