import { settleChanges } from "#project/sync/index";
import { generateApiDeclarations } from "#scripts/codegen/operations/generateApiDeclarations";
import { loadRunConfig } from "#tools/nexus/index";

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
