#!/usr/bin/env node

import { launch } from "@auaust/extendo/launch";

// @debt a hook whose program fails to load exits 1 instead of failing open with a message, since the failure handler runs only once the program loads
await launch(async () => {
  const { loadEngrenageProgram } = await import("#workflows/cli");

  return loadEngrenageProgram("metalbrain", import.meta.url, async () => {
    const [
      { createMetalbrain },
      { hookCommand },
      { dataEntry, lineEntry },
    ] = await Promise.all([
      import("#bin/metalbrain"),
      import("#bin/metalbrain/hook"),
      import("@auaust/extendo/reports"),
    ]);

    const metalbrain = createMetalbrain({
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
      root: metalbrain,
      async onError(error, { args, path, reporter, report }) {
        if (path?.[0] !== hookCommand) {
          await report();

          const [group, command, name] = path ?? [];

          if (
            group !== "planning" ||
            command !== "issue" ||
            name === undefined
          ) {
            return;
          }

          const { explainIssueBypass } = await import("#metalbrain/planning");

          const bypass = explainIssueBypass(name, error);

          if (bypass !== undefined) {
            reporter.log(bypass);
          }

          return;
        }

        const { toFailOpenOutput } = await import("#metalbrain/claude/hooks");

        const output = toFailOpenOutput([metalbrain.name, ...args], error);

        reporter.log(dataEntry(output, [lineEntry(output.systemMessage)]));

        process.exitCode = undefined;
      },
    };
  });
});
