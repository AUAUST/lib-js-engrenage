import { settleChanges } from "#project/sync";
import { generateApiDeclarations } from "#scripts/codegen/operations/generateApiDeclarations.ts";
import { loadRunConfig } from "#tools/extendo";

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
