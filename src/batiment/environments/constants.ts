import {
  array,
  object,
  optional,
  record,
  string,
  union,
  unknown,
} from "valibot";

import { freeze } from "@auaust/toolkit/object";

export const environmentPresetFields = freeze({
  name: string(),
  languages: optional(
    array(
      union(
        freeze([
          string(),
          object({
            name: string(),
            options: optional(record(string(), unknown())),
          }),
        ] as const),
      ),
    ),
  ),
  namespace: optional(string()),
});

export const environmentMetadataFile = ".environment.json";
