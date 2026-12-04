import { getRunContext } from "#nexus/cli";
import { reportClones } from "#tools/jscpd";
import { loadRunConfig } from "#tools/nexus";

export default async function (reference: string): Promise<void> {
  const report = await reportClones(await loadRunConfig(), {
    since: reference,
  });

  getRunContext().reporter.log(report ?? `No new clones since ${reference}.`);
}
