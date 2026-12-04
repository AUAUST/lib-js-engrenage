import { declareStructureOptions } from "#batiment/scopes/index.ts";
import {
  declareList,
  declareObject,
  directorySchema,
} from "#foundation/options/index.ts";
import { defaultReferenceDirectories } from "#project/environments/constants.ts";

export const referenceSchema = declareObject(
  {
    ...declareStructureOptions(),
    dirs: declareList(directorySchema, {
      description: "Directories of the reference environment, each child directory a domain documenting one outside platform.",
      optional: { value: defaultReferenceDirectories },
    }),
  },
  {
    description: [
      "The environment documenting the outside platforms the project relies on, each child directory of its root a domain.",
      "Only an explicit entry enables it, whether its directories exist or not.",
    ],
    optional: {
      value: false,
    },
    disable: {
      value: {
        dirs: [],
      },
    },
  },
);
