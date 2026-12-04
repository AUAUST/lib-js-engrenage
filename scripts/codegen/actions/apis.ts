import { settleChanges } from "#project/sync/index.ts";
import { generateApiDeclarations } from "#scripts/codegen/operations/generateApiDeclarations.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

export default async function (
  groups: string[],
  { check }: { check: boolean },
): Promise<void> {
  const config = await loadRunConfig();

  await generateApiDeclarations(config, groups);

  await settleChanges(config, {
    check,
  });
}
