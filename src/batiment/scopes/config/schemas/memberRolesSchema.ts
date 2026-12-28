import { array, string } from "valibot";

import { declare, declareObject } from "@auaust/nexus/options";

export const memberRolesSchema = declareObject(
  {
    enable: declare(array(string()), {
      description: "Opt-in roles of the environment to turn on for the member's root files and its whole subtree, by name.",
    }),
  },
  {
    description: "Opt-in roles the member enables. A directory of a namespace spanning several takes them only from its metafile.",
    optional: {
      explain: "none",
      compute() {
        return { enable: [] };
      },
    },
  },
);
