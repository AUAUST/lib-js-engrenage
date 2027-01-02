import { map } from "@auaust/toolkit/array";

import { getFixtureLinter } from "#tests/helpers/getFixtureLinter.ts";
import type { Options } from "#tools/eslint/types";

export async function lintedRules(file: string, options?: Options) {
  const eslint = await getFixtureLinter(options);

  const [result] = await eslint.lintFiles([file]);

  return map(result?.messages ?? [], (message) => message.ruleId);
}
