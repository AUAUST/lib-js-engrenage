import { getRunContext } from "@auaust/extendo";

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

  if (!check) {
    return void (await project.settle());
  }

  if (await project.checkWrites()) {
    process.exitCode = 1;
  } else {
    getRunContext().reporter.log("Every agent file is up to date.");
  }
}
