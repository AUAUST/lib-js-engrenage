import { getRunContext } from "#nexus/cli/index.ts";
import { reportClones } from "#tools/jscpd/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (reference: string): Promise<void> {
  const report = await reportClones(await loadRunConfig(), {
    since: reference,
  });

  getRunContext().reporter.log(report ?? `No new clones since ${reference}.`);
}
