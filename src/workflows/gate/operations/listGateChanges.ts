import { flatMap, toArray } from "@auaust/toolkit/array";
import { concat, unique } from "@auaust/toolkit/iterable";

import {
  listChangedFiles,
  listCommitFiles,
  listRemovedFiles,
  listUncompletedHandovers,
  readHead,
  runGit,
  type ChangeMode,
} from "#tools/git";
import type { GateChanges } from "#project/gate";
import type { Directory, Files } from "#types";

async function listHandoverFiles(
  root: Directory,
  head: string,
): Promise<Files> {
  const handovers = await listUncompletedHandovers(root, head);

  const files = await Promise.all(
    handovers.map(({ hash }) => listCommitFiles(root, hash)),
  );

  return toArray(unique(flatMap(files, (paths) => paths)));
}

async function listTrackedFiles(
  root: Directory,
  files: Files,
): Promise<ReadonlySet<string>> {
  const output = await runGit(root, [
    "--literal-pathspecs",
    "ls-files",
    "--cached",
    "-z",
    "--",
    ...files,
  ]);

  return new Set(output.split("\0"));
}

/**
 * The files a gate run in `mode` checks: those its changes touch, and those the
 * uncompleted handover commits under them touched, since no gate passed them. An
 * unchanged worktree has nothing to check, whatever it was handed.
 *
 * @throws {Error} When git fails.
 */
export async function listGateChanges(
  root: Directory,
  mode: ChangeMode,
): Promise<GateChanges> {
  const head = await readHead(root);

  const [files, removed] = await Promise.all([
    listChangedFiles(root, mode, head),
    listRemovedFiles(root, mode, head),
  ]);

  if (
    head === undefined ||
    (mode === "worktree" && files.length + removed.length === 0)
  ) {
    return { files, removed };
  }

  const handed = await listHandoverFiles(root, head);

  if (handed.length === 0) {
    return { files, removed };
  }

  const tracked = await listTrackedFiles(root, handed);

  const absent = new Set(removed);

  function isPresent(file: string): boolean {
    return tracked.has(file) && !absent.has(file);
  }

  return {
    files: toArray(unique(concat(files, handed.filter(isPresent)))),
    removed: toArray(
      unique(
        concat(
          removed,
          handed.filter((file) => {
            return !isPresent(file) && !files.includes(file);
          }),
        ),
      ),
    ),
  };
}
