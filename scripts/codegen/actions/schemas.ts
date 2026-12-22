import { settleChanges } from "#project/sync";
import { generateMetadataSchemas } from "#scripts/codegen/operations/generateMetadataSchemas.ts";
import { loadRunConfig } from "#tools/extendo";

export default async function ({ check }: { check: boolean }): Promise<void> {
  const config = await loadRunConfig();

  await generateMetadataSchemas(config);

  await settleChanges(config, {
    check,
  });
}
