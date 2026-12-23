import { createDraft } from "#metalbrain/planning";
import { settleChanges } from "#project/sync";
import { loadRunConfig } from "#tools/extendo";
import { loadPlanningHost } from "#tools/metalbrain";

export default async function (
  type: string,
  options: {
    slug?: string | undefined;
    repo?: string | undefined;
    parent?: string | undefined;
    after?: string | undefined;
  },
): Promise<void> {
  const config = await loadRunConfig();

  await createDraft(await loadPlanningHost(config), type, options);

  await settleChanges(config, { check: false });
}
