import { readStagedChanges, type CommitMessage } from "#tools/git";
import {
  declaresMetalbrain,
  loadHostedProject,
  loadProjectFunctions,
} from "#tools/metalbrain";
import type { LoadedConfig } from "#project/config";

const typePrefix = /^[a-z]+:\s*/u;

/**
 * The lines printing the backlog entries a commit may relate to, as metalbrain
 * finds them from `message`'s subject and the staged changes; none when none
 * relates or metalbrain is undeclared.
 *
 * @throws {Error} When git fails, or a record file is invalid.
 */
export async function listRelatedRecords(
  config: LoadedConfig,
  { subject }: CommitMessage,
): Promise<readonly string[]> {
  const { root } = config.context;

  if (!(await declaresMetalbrain(root))) {
    return [];
  }

  const {
    findRelatedRecords,
  } = await loadProjectFunctions(config, ["findRelatedRecords"]);

  const { files, added } = await readStagedChanges(root);

  const related = await findRelatedRecords(await loadHostedProject(config), {
    subject: subject.replace(typePrefix, ""),
    files,
    added,
  });

  return related.length === 0
    ? []
    : ["Matching entries that might be related:", ...related];
}
