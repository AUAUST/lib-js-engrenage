import { command } from "#nexus/cli/index.ts";
import { scriptsSource } from "#tools/nexus/index.ts";
import { extensionsSource } from "#workflows/cli/index.ts";

import packageJson from "#package.json" with { type: "json" };

export default command({
  name: "engrenage",
  description: packageJson.description,
  version: packageJson.version,
  subcommands: [
    () => {
      return import("#bin/engrenage/builtins.ts");
    },
    extensionsSource(),
    scriptsSource(),
  ],
});
