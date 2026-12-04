import { runGit } from "#tools/git/operations/runGit.ts";
import type { ChangedLines } from "#tools/git/types/ChangedLines.ts";
import type { Directory } from "#types/Directory.ts";
import type { Files } from "#types/Files.ts";

const targetPattern = /^\+\+\+ (.+)$/;

const hunkPattern = /^@@ -\d+(?:,\d+)? \+(\d+)(?:,(\d+))? @@/;

function parseDiff(output: string): readonly ChangedLines[] {
  const changed: { file: string; lines: Set<number> }[] = [];

  let header = false;

  for (const line of output.split("\n")) {
    if (line.startsWith("diff --git ")) {
      header = true;

      continue;
    }

    const target = header ? targetPattern.exec(line)?.[1] : undefined;

    if (target !== undefined) {
      changed.push({ file: target, lines: new Set() });

      continue;
    }

    const hunk = hunkPattern.exec(line);

    const current = changed.at(-1);

    if (hunk === null || current === undefined) {
      continue;
    }

    header = false;

    const start = Number(hunk[1]);

    const count = hunk[2] === undefined ? 1 : Number(hunk[2]);

    for (let offset = 0; offset < count; offset++) {
      current.lines.add(start + offset);
    }
  }

  return changed.filter(({ file, lines }) => {
    return file !== "/dev/null" && lines.size > 0;
  });
}

/**
 * Lists, among `files` relative to `root`, those the working tree changed against
 * the commit `base` and the lines it added or changed in each, then the untracked
 * ones, which git does not ignore, as wholly new.
 *
 * @throws {Error} When git fails, such as on an unknown `base`.
 */
export async function listChangedLines(
  root: Directory,
  { base, files }: { base: string; files: Files },
): Promise<readonly ChangedLines[]> {
  if (files.length === 0) {
    return [];
  }

  await runGit(root, ["rev-parse", "--verify", `${base}^0`]);

  const [diff, untracked] = await Promise.all([
    runGit(root, [
      "-c",
      "core.quotePath=false",
      "diff",
      "--unified=0",
      "--no-color",
      "--no-ext-diff",
      "--no-renames",
      "--no-prefix",
      "--relative",
      base,
      "--",
      ...files,
    ]),
    runGit(root, [
      "ls-files",
      "--others",
      "--exclude-standard",
      "-z",
      "--",
      ...files,
    ]),
  ]);

  return [
    ...parseDiff(diff),
    ...untracked
      .split("\0")
      .filter((file) => {
        return file !== "";
      })
      .map((file): ChangedLines => {
        return { file };
      }),
  ];
}
