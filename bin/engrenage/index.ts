import { command } from "@auaust/extendo";

import { scriptsSource } from "#tools/extendo";
import { extensionsSource } from "#workflows/cli";

import packageJson from "#package.json" with { type: "json" };

export default command({
  name: "engrenage",
  description: packageJson.description,
  subcommands: [
    () => {
      return import("#bin/engrenage/builtins.ts");
    },
    extensionsSource(),
    scriptsSource(),
  ],
});
