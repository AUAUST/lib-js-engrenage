import { freeze, getOwn } from "@auaust/toolkit/object";
import type { OutputOf } from "@auaust/nexus/options";

import { testVariants } from "#project/environments/constants";
import { composeVariantPatterns } from "#project/environments/utils/composeVariantPatterns.ts";
import type { testsSchema } from "#project/environments/config/schemas/testsSchema.ts";
import type { ResolvedTestsPatterns } from "#project/environments/types";
import type { Glob } from "#types";

export function composeTestsPatterns(
  option: OutputOf<typeof testsSchema>,
  extension: Glob,
): ResolvedTestsPatterns {
  const patterns = composeVariantPatterns(option, testVariants, extension);

  return freeze({
    plain: getOwn(patterns, "plain") ?? [],
    source: getOwn(patterns, "src") ?? [],
    dist: getOwn(patterns, "dist") ?? [],
  });
}
