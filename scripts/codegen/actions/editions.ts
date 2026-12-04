import { settleChanges } from "#project/sync/index.ts";
import { generateEditions } from "#scripts/codegen/operations/generateEditions.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function ({ check }: { check: boolean }): Promise<void> {
  const config = await loadRunConfig();

  await generateEditions(config);

  await settleChanges(config, {
    check,
  });
}
