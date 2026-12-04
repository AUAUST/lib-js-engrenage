import { createBacklogCategory } from "#metalbrain/backlog/index.ts";
import { settleChanges } from "#project/sync/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (
  category: string,
  purpose: string,
): Promise<void> {
  const config = await loadRunConfig();

  await createBacklogCategory(config.context.filesystem, category, purpose);

  await settleChanges(config, { check: false });
}
