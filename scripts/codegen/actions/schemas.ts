import { settleChanges } from "#project/sync/index.ts";
import { generateMetadataSchemas } from "#scripts/codegen/operations/generateMetadataSchemas.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function ({ check }: { check: boolean }): Promise<void> {
  const config = await loadRunConfig();

  await generateMetadataSchemas(config);

  await settleChanges(config, {
    check,
  });
}
