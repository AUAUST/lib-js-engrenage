import { loadConfig } from "#project/config/operations/loadConfig.ts";
import { runSync } from "#project/sync";
import { settleChanges } from "#project/sync/operations/settleChanges.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createGitRepository } from "#tests/helpers/createGitRepository.ts";

async function syncProject(root: string) {
  const config = await loadConfig(root, { reporter: createTestReporter() });

  try {
    const failures = await runSync(config);

    await settleChanges(config, { check: false, failures });
  } finally {
    loadConfig.refresh(root);
  }
}

export function createSyncedRepository(
  files: Record<string, string>,
  modules: readonly string[],
) {
  return createGitRepository(files, modules, syncProject);
}
