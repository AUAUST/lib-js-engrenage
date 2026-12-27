import { array, string } from "valibot";

import { declare, unset } from "@auaust/nexus/options";

import { declareLanguages } from "#batiment/environments/config/declarers/declareLanguages.ts";
import { debtSchema } from "#batiment/members";
import { directorySchema, globSchema } from "#foundation/options";

export function declareEnvironmentOptions() {
  return {
    preset: declare(string(), {
      description: "Name of the environment preset the environment tunes, required unless the environment is contributed.",
      optional: unset("the contributed environment's"),
    }),
    languages: declareLanguages(
      "the contributed environment's, otherwise its preset's",
    ),
    dirs: declare(array(directorySchema), {
      description: "Directories the environment is placed on, each covering its subtree, a workspace's included, a glob placing it on each directory it matches.",
      optional: unset("the contributed environment's, otherwise none"),
    }),
    files: declare(array(globSchema), {
      description: "Globs, matched at the project root only, of the files the environment is placed on.",
      optional: unset("the contributed environment's, otherwise none"),
    }),
    purpose: declare(string(), {
      description: "One line stating what the top-level namespace the environment places holds, when its preset names a namespace kind; its `.namespace.json` overrides it.",
      optional: { value: undefined },
    }),
    debt: debtSchema,
  };
}
