import { getRunContext } from "@auaust/extendo";

import { createGithubClient, syncLabels } from "#metalbrain/planning";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";
import { loadPlanningHost } from "#tools/metalbrain";

export default async function ({ check }: { check: boolean }): Promise<void> {
  const { reporter } = getRunContext();

  const config = await loadRunConfig();

  const { labels } = await config.resolve("github");

  const host = await loadPlanningHost(config);

  const {
    diff: { create, update, extra },
    refreshed,
  } = await syncLabels(host, await createGithubClient(), labels, { check });

  if (check) {
    for (const { name } of create) {
      reporter.log(`missing ${name}`);
    }

    for (const { name } of update) {
      reporter.log(`differs ${name}`);
    }

    for (const name of extra) {
      reporter.log(`extra ${name}`);
    }

    if (create.length > 0 || update.length > 0 || extra.length > 0) {
      process.exitCode = 1;
    }

    return;
  }

  for (const { name } of create) {
    reporter.log(`created ${name}`);
  }

  for (const { name } of update) {
    reporter.log(`updated ${name}`);
  }

  for (const name of extra) {
    reporter.log(
      `extra ${name}: delete it with \`metalbrain github labels prune\``,
    );
  }

  if (refreshed) {
    await settleChanges(config, { check: false });
  }
}
