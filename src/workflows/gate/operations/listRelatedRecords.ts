import { renderDenseEntry } from "@auaust/extendo/reports";
import { flatMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { raw } from "@auaust/toolkit/string";

import { readStagedChanges, type CommitMessage } from "#tools/git";
import { declaresMetalbrain, loadMetalbrain } from "#tools/metalbrain";
import { commitSimilarityThreshold } from "#workflows/gate/constants";
import type { LoadedConfig } from "#project/config";

const typePrefix = /^[a-z]+:\s*/u;

function createDebtPattern(debtMarker: string) {
  return new RegExp(
    raw`(?:\/\/|\/\*+|^\s*\*|#|<!--)\s*${debtMarker}\s+(\S.*?)\s*(?:\*\/|-->)?\s*$`,
    "u",
  );
}

/**
 * The lines printing, as a `formatRecordTree` tree, the backlog entries a commit
 * may relate to, as `findSimilarRecords` finds them at `commitSimilarityThreshold`
 * from `message`'s subject and each debt marker statement the staged changes
 * add, or from the files they touch; none when none relates or metalbrain
 * is undeclared.
 *
 * @throws {Error} When git fails, or as `findSimilarRecords` throws.
 */
export async function listRelatedRecords(
  config: LoadedConfig,
  { subject }: CommitMessage,
): Promise<string[]> {
  const { root, filesystem } = config.context;

  if (!(await declaresMetalbrain(root))) {
    return [];
  }

  const [
    { backlog },
    { debtMarker },
    { formatRecordTree },
    { findSimilarRecords },
  ] = await awaitAll([
    loadMetalbrain(root, "backlog/constants"),
    loadMetalbrain(root, "debt/constants"),
    loadMetalbrain(root, "kinds"),
    loadMetalbrain(root, "records"),
  ]);

  const debtComment = createDebtPattern(debtMarker);

  const { files, added } = await readStagedChanges(root);

  const statements = flatMap(added, (line) => {
    return debtComment.exec(line)?.[1] ?? [];
  });

  const related = await findSimilarRecords(filesystem, [backlog], {
    texts: [subject.replace(typePrefix, ""), ...statements],
    files,
    threshold: commitSimilarityThreshold,
  });

  if (related.length === 0) {
    return [];
  }

  return [
    "Matching entries that might be related:",
    ...renderDenseEntry(
      formatRecordTree(
        map(related, ({ record }) => {
          return record;
        }),
      ),
    ),
  ];
}
