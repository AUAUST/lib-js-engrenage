import { iterable } from "@auaust/toolkit";
import { filter, join, sort } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { createFilesystem, createGlobMatcher } from "#foundation/filesystem";
import { listGenerators } from "#project/generators/operations/listGenerators.ts";
import { runGenerator } from "#project/generators/operations/runGenerator.ts";
import type { LoadedConfig } from "#project/config";
import type { GateResult } from "#project/gate";
import type { ResolvedGenerator } from "#project/generators/types";
import type { Directory, File, Files } from "#types";

async function readOutputs(
  root: Directory,
  { outputs }: ResolvedGenerator,
): Promise<ReadonlyMap<File, string | undefined>> {
  const filesystem = createFilesystem(root);

  const files = await filesystem.glob(outputs);

  return new Map(
    await awaitAll(
      iterable.map(files, async (file) => {
        return [file, await filesystem.read(file)] as const;
      }),
    ),
  );
}

function listChangedOutputs(
  before: ReadonlyMap<File, string | undefined>,
  after: ReadonlyMap<File, string | undefined>,
): Files {
  const files = new Set([...before.keys(), ...after.keys()]);

  return sort(
    filter([...files], (file) => {
      return before.get(file) !== after.get(file);
    }),
  );
}

/**
 * Runs every generator of the project in declaration order, stopping at the first
 * that fails or that changes, adds or removes an output Git does not ignore,
 * naming the result after it.
 */
export async function regenerateAll(config: LoadedConfig): Promise<GateResult> {
  const { root } = config.context;

  for (const generator of await listGenerators(config)) {
    const before = await readOutputs(root, generator);

    const result = await runGenerator(root, generator);

    if (!result.ok) {
      return result;
    }

    const after = await readOutputs(root, generator);

    const changed = listChangedOutputs(before, after);

    if (changed.length === 0) {
      continue;
    }

    const git = await config.resolve("git");

    const isIgnored = createGlobMatcher(await git.ignored);

    const outdated = filter(changed, (file) => !isIgnored(file));

    if (outdated.length > 0) {
      return {
        ok: false,
        output: `Outputs out of date with their inputs, regenerated; commit them:\n${join(outdated, "\n")}`,
        name: generator.name,
      };
    }
  }

  return { ok: true, output: "" };
}
