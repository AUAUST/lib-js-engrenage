import { command } from "#nexus/cli/index";
import { extensionsSource, scriptsSource } from "#tools/nexus/index";

import packageJson from "#package.json" with { type: "json" };

export default command({
  name: "engrenage",
  description: packageJson.description,
  version: packageJson.version,
  subcommands: [
    () => {
      return import("#bin/engrenage/builtins");
    },
    extensionsSource(),
    scriptsSource(),
  ],
});
