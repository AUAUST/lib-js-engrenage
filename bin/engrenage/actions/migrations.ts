import { getRunContext } from "@auaust/extendo";

import { reportMigrations } from "#tools/changesets/migrations";
import { loadRunConfig } from "#tools/extendo";

export default async function (
  name: string | undefined,
  { from, to }: { from?: string | undefined; to?: string | undefined },
): Promise<void> {
  const config = await loadRunConfig({ validated: false });

  const report = await reportMigrations(config, {
    name,
    from,
    to,
  });

  getRunContext().reporter.log(report);
}
