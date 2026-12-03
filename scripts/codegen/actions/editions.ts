import { settleChanges } from "#project/sync/index";
import { generateEditions } from "#scripts/codegen/operations/generateEditions";
import { loadRunConfig } from "#tools/nexus/index";

export default async function ({ check }: { check: boolean }): Promise<void> {
  const config = await loadRunConfig();

  await generateEditions(config);

  await settleChanges(config, {
    check,
  });
}
