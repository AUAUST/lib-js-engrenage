import { settleChanges } from "#project/sync";
import { createDraft } from "#tools/github";
import { loadRunConfig } from "#tools/nexus";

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
