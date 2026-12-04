import { settleChanges } from "#project/sync/index.ts";
import { createDraft } from "#tools/github/index.ts";
import { loadRunConfig } from "#tools/nexus/index.ts";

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

  await createDraft(config, type, options);

  await settleChanges(config, { check: false });
}
