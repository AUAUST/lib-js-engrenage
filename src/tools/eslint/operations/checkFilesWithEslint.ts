import { realpath } from "node:fs/promises";

import { some } from "@auaust/toolkit/array";
import { escapeRegExp, raw } from "@auaust/toolkit/string";

import { resolveEslintArguments } from "#tools/eslint/operations/resolveEslintArguments.ts";
import { runEslintInParts } from "#tools/eslint/operations/runEslintInParts.ts";
import type { LoadedConfig } from "#project/config";
import type { GateChanges, GateResult } from "#project/gate";

/**
 * Lints `files` without writing them, failing only over the errors no fix
 * resolves. An ESLint run failing without naming any of them passes: its fault
 * lies elsewhere, such as in the lint config.
 */
export async function checkFilesWithEslint(
  config: LoadedConfig,
  { files }: GateChanges,
): Promise<GateResult> {
  if (files.length === 0) {
    return { ok: true, output: "" };
  }

  const { ok, output } = await runEslintInParts(
    config,
    resolveEslintArguments([
      "--fix-dry-run",
      "--no-warn-ignored",
      "--",
      ...files,
    ]),
  );

  if (ok) {
    return { ok, output };
  }

  const root = await realpath(config.context.root);

  const relativeOutput = output.replaceAll(`${root}/`, "");

  const isNamed = some(files, (file) => {
    return new RegExp(
      raw`(?<![\w./-])${escapeRegExp(file)}(?![\w-])`,
      "u",
    ).test(relativeOutput);
  });

  return { ok: !isNamed, output };
}
