import { loadConfig } from "#project/config/services/loadConfig.ts";
import { createStepContext } from "#workflows/init/adapters/createStepContext.ts";
import { createPrompter } from "#workflows/init/operations/createPrompter.ts";
import type { Directory } from "#types";

/**
 * The context `init --yes` runs its steps with in the project at `root`.
 */
export async function createInitContext(root: Directory) {
  return createStepContext({
    config: await loadConfig(root),
    prompter: createPrompter({ yes: true }),
  });
}
