import { check, pipe, record, string } from "valibot";

import { every } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";
import { split } from "@auaust/toolkit/string";

import { fileSchema } from "#foundation/options";

function countWildcards(value: string): number {
  return split(value, "*").length - 1;
}

export const exposedFilesSchema = pipe(
  record(string(), fileSchema),
  check((exposed) => {
    return every(entries(exposed), ([subpath, target]) => {
      const wildcards = countWildcards(subpath);

      return wildcards <= 1 && wildcards === countWildcards(target);
    });
  }, "Each exposed subpath and its target need the same number of '*', at most one"),
);
