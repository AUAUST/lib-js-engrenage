import { loadDeclaredSource } from "#tools/metalbrain/adapters/loadDeclaredSource.ts";
import {
  declaresMetalbrain,
  loadDeclaredEntry,
} from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";

/**
 * Why metalbrain's disclosure policy refuses `text`, named `subject` in the
 * reason, as one written in `config`'s project; `undefined` when it accepts it
 * or the project does not declare metalbrain's package.
 *
 * @throws {Error} The declared package is not installed or configured.
 */
export async function findDisclosure(
  config: LoadedConfig,
  subject: string,
  text: string,
): Promise<string | undefined> {
  const { root } = config.context;

  if (!(await declaresMetalbrain(root))) {
    return;
  }

  const { createDisclosurePolicy } = await loadDeclaredEntry(root, "commands");

  const policy = createDisclosurePolicy(await loadDeclaredSource(config));

  return policy.findRefusal(subject, { text });
}
