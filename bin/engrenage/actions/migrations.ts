import { getRunContext } from "@auaust/extendo";

import { reportMigrations } from "#tools/changesets/migrations";
import { loadRunConfig } from "#tools/extendo";

export default async function (
  name: string | undefined,
  { from, to }: { from?: string | undefined; to?: string | undefined },
): Promise<void> {
  const report = await reportMigrations(await loadRunConfig(), {
    name,
    from,
    to,
  });

  getRunContext().reporter.log(report);
}
