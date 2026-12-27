import { declareObject } from "@auaust/nexus/options";

import { prettierignoreFile } from "#constants";
import { declareLocation } from "#foundation/options";

export const prettierSchema = declareObject(
  {
    prettierignore: declareLocation({
      description: "The `.prettierignore` file that sync updates with the generated paths.",
      optional: { value: prettierignoreFile },
    }),
  },
  {
    optional: true,
  },
);
