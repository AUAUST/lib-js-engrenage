import { getRunContext } from "@auaust/extendo";

import { describeThrown } from "#foundation/thrown";
import type { CommandHost } from "#metalbrain/commands";

export default async function (
  host: CommandHost,
  {
    check,
    settings,
  }: {
    check: boolean;
    settings: boolean;
  },
): Promise<void> {
  const project = await host.loadProject();

  await project.writeAgentFiles({ settings });

  const failures = await project.checkAgentFiles();

  const outdated = check && (await project.checkWrites());

  if (!check) {
    await project.settle();
  }

  const { reporter } = getRunContext();

  for (const { check: name, error } of failures) {
    reporter.error(`failed: ${name}\n${describeThrown(error)}`);
  }

  if (outdated || failures.length > 0) {
    process.exitCode = 1;
  } else if (check) {
    reporter.log("Every agent file is up to date.");
  }
}
