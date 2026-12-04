import { command } from "#nexus/cli/index.ts";

import hook from "#bin/metalbrain/hook/index.ts";

export default command({
  name: "metalbrain",
  description: "Run agent tooling: dispatch, planning, GitHub metadata, records and hooks.",
  subcommands: [
    hook,
    () => {
      return import("#bin/metalbrain/builtins.ts");
    },
  ],
});
