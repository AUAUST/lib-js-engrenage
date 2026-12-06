import { getRunContext } from "#nexus/cli";
import { reportMigrations } from "#tools/changesets/migrations";
import { loadRunConfig } from "#tools/nexus";

export default async function (
  name: string | undefined,
  { from }: { from?: string | undefined },
): Promise<void> {
  const report = await reportMigrations(await loadRunConfig(), { name, from });

  getRunContext().reporter.log(report);
}
