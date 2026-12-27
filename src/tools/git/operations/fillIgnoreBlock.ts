import { find, join as toolkitJoin } from "@auaust/toolkit/array";
import { cache, memoize } from "@auaust/toolkit/function";
import { join, map } from "@auaust/toolkit/iterable";
import { getOwn, keys } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules";
import { locateIgnoreFiles } from "#tools/git/operations/locateIgnoreFiles.ts";
import type { DirectiveFill, LoadedConfig } from "#project/config";
import type { File, GlobGroup, IgnorePresets } from "#types";

function renderGroup({ title, globs }: GlobGroup): string {
  return toolkitJoin([`# ${title}`, ...globs], "\n");
}

async function createPresets(
  config: LoadedConfig,
  file: File,
): Promise<IgnorePresets> {
  const located = await locateIgnoreFiles(config);

  const contribution = find(located, (ignoreFile) => ignoreFile.file === file);

  if (contribution === undefined) {
    throw new Error("No ignore.files contribution declares the file");
  }

  const create = await loadLazy(contribution.entry);

  return create(config);
}

function createConfigPresets(config: LoadedConfig) {
  function presetsOf(file: File): Promise<IgnorePresets> {
    return createPresets(config, file);
  }

  return memoize(presetsOf);
}

const configPresetsOf = cache(createConfigPresets);

/**
 * Fills an `# @ignore <preset>` block with that preset's glob groups, taken from
 * the `ignore.files` contribution whose resource is the file.
 *
 * @throws {Error} The marker names no single preset, or an unknown one.
 */
export const fillIgnoreBlock: DirectiveFill = async ({
  args,
  file,
  config,
}) => {
  const [name, ...others] = args;

  if (name === undefined || others.length > 0) {
    throw new Error("Expected a single preset");
  }

  const presets = await configPresetsOf(config)(file);

  const preset = getOwn(presets, name);

  if (preset === undefined) {
    throw new Error(
      `Unknown preset "${name}", expected one of: ${toolkitJoin(keys(presets), ", ")}`,
    );
  }

  return join(map(preset(), renderGroup), "\n\n");
};
