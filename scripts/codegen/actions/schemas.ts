import { settleChanges } from "#project/sync/index";
import { generateMetadataSchemas } from "#scripts/codegen/operations/generateMetadataSchemas";
import { loadRunConfig } from "#tools/nexus/index";

export default async function ({ check }: { check: boolean }): Promise<void> {
  const config = await loadRunConfig();

  await generateMetadataSchemas(config);

  await settleChanges(config, {
    check,
  });
}
