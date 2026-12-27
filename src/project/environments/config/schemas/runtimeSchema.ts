import { declare, declareObject } from "@auaust/nexus/options";
import { toNumber } from "@auaust/toolkit/number";

import { engrenage } from "#constants";
import { nodeMajorSchema } from "#project/baseline/constants";

import manifest from "#package.json" with { type: "json" };

export const runtimeSchema = declareObject(
  {
    node: declare(nodeMajorSchema, {
      description: [
        "Node major of the development tooling (tests, scripts, tooling files), checked against the known Node releases.",
        "It feeds `devEngines.runtime` of `package.json` and the Node types of those environments.",
      ],
      optional: {
        explain: "the Node major engrenage itself requires",
        compute() {
          const major = /\d+/.exec(manifest.engines.node)?.[0];

          if (major === undefined) {
            throw new Error(
              `${engrenage} declares no engines.node to default to`,
            );
          }

          return toNumber(major);
        },
      },
    }),
  },
  {
    optional: true,
  },
);
