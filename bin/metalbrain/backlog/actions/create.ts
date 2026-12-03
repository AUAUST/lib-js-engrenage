import { createBacklogCategory } from "#metalbrain/backlog/index";
import { settleChanges } from "#project/sync/index";
import { loadRunConfig } from "#tools/nexus/index";

export default async function (
  category: string,
  purpose: string,
): Promise<void> {
  const config = await loadRunConfig();

  await createBacklogCategory(config.context.filesystem, category, purpose);

  await settleChanges(config, { check: false });
}
