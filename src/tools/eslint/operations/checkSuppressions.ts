import { includes, join } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { readTextFile, relativeWithin } from "#foundation/filesystem";
import { parseSuppressions } from "#tools/eslint/utils/parseSuppressions.ts";
import { readCommittedFile, readRenamedFiles } from "#tools/git";
import type { LoadedConfig } from "#project/config";
import type { GateChanges, GateResult } from "#project/gate";

/**
 * Fails when the changed suppressions file suppresses more violations of a rule
 * in a file than the `HEAD` commit does, under the path `HEAD` holds the file at.
 */
export async function checkSuppressions(
  config: LoadedConfig,
  { files }: GateChanges,
): Promise<GateResult> {
  const { root } = config.context;

  const resources = await config.resolve("resources");

  const path = resources.path("eslint-suppressions.json");

  const file = relativeWithin(root, path);

  if (!includes(files, file)) {
    return { ok: true, output: "" };
  }

  const current = parseSuppressions(await readTextFile(path), file);

  const committed = parseSuppressions(
    await readCommittedFile(root, file),
    file,
  );

  const renamed = await readRenamedFiles(root);

  const added: string[] = [];

  for (const [source, rules] of entries(current)) {
    for (const [rule, { count }] of entries(rules)) {
      const previous = (
        committed[renamed.get(source) ?? source]?.[rule]?.count ?? 0
      );

      if (count > previous) {
        added.push(`${source} ${rule}: ${previous} → ${count}`);
      }
    }
  }

  return {
    ok: added.length === 0,
    output: `Fix these violations instead of suppressing them in ${file}:\n${join(added, "\n")}`,
  };
}
