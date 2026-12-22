import { getRunContext } from "@auaust/extendo";
import { isNumber } from "@auaust/toolkit";
import { assemble } from "@auaust/toolkit/array";

import { loadRunConfig } from "#tools/extendo";
import { reportClones } from "#tools/jscpd";

export default async function (
  reference: string,
  { minTokens, noRenamed, noGap, noAst }: Readonly<Record<string, unknown>>,
): Promise<void> {
  if (minTokens !== undefined && !isNumber(minTokens)) {
    throw new TypeError("The `--min-tokens` option parses to no number");
  }

  const report = await reportClones(await loadRunConfig(), {
    since: reference,
    minTokens,
    skipped: assemble(
      noRenamed === true && (["renamed"] as const),
      noGap === true && (["gap"] as const),
      noAst === true && (["ast"] as const),
    ),
  });

  getRunContext().reporter.log(report ?? `No new clones since ${reference}.`);
}
