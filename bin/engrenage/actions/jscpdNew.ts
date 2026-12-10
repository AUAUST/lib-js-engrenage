import { isNumber } from "@auaust/toolkit";

import { getRunContext } from "#nexus/cli";
import { reportClones } from "#tools/jscpd";
import { loadRunConfig } from "#tools/nexus";

export default async function (
  reference: string,
  { minTokens }: Readonly<Record<string, unknown>>,
): Promise<void> {
  if (minTokens !== undefined && !isNumber(minTokens)) {
    throw new TypeError("The `--min-tokens` option parses to no number");
  }

  const report = await reportClones(await loadRunConfig(), {
    since: reference,
    minTokens,
  });

  getRunContext().reporter.log(report ?? `No new clones since ${reference}.`);
}
