import { command } from "#nexus/cli";
import { scriptsSource } from "#tools/nexus";
import { extensionsSource } from "#workflows/cli";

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
