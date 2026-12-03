import { getRunContext } from "#nexus/cli/index";
import { reportClones } from "#tools/jscpd/index";
import { loadRunConfig } from "#tools/nexus/index";

export default async function (reference: string): Promise<void> {
  const report = await reportClones(await loadRunConfig(), {
    since: reference,
  });

  getRunContext().reporter.log(report ?? `No new clones since ${reference}.`);
}
