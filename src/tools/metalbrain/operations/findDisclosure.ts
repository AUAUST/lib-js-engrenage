import { loadHostedProject } from "#tools/metalbrain/adapters/loadHostedProject.ts";
import {
  declaresMetalbrain,
  loadProjectFunctions,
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
  if (!(await declaresMetalbrain(config.context.root))) {
    return;
  }

  const metalbrain = await loadProjectFunctions(config, ["findDisclosure"]);

  return metalbrain.findDisclosure(await loadHostedProject(config), {
    subject,
    text,
  });
}
