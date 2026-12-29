import { isPlainObject, isString } from "@auaust/toolkit";
import { filter, flatMap } from "@auaust/toolkit/array";
import type { Reporter } from "@auaust/extendo/reports";
import type { FoundConfig } from "@auaust/nexus/config";

import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { checkCompatibility } from "#project/config/operations/checkCompatibility.ts";
import { loadBuiltinExtensions } from "#project/config/operations/loadBuiltinExtensions.ts";
import { loadPackageExtension } from "#project/config/operations/loadPackageExtension.ts";
import { readExtensions } from "#project/config/utils/readExtensions.ts";
import type { ReadFiles } from "#project/config/apis";
import type { Extension, LoadedConfig, RawConfig } from "#project/config/types";
import type { PackageName } from "#types";

/**
 * Composes the config a found one states, loading the built-in extensions
 * and those it lists.
 *
 * @throws When it is no object, an extension is incompatible, or a listed package
 * is not installed or states no valid contributions.
 */
export async function composeConfig(
  { root, file, input }: FoundConfig<RawConfig>,
  {
    reporter,
    readFiles,
    since,
  }: { reporter: Reporter; readFiles: ReadFiles; since: number },
): Promise<LoadedConfig> {
  if (file !== undefined) {
    await readFiles.record(file, since);
  }

  const source = file ?? root;

  if (!isPlainObject(input)) {
    throw new TypeError(
      `${source} must export a config object or a function returning one`,
    );
  }

  const { builtins, missing } = await loadBuiltinExtensions(root);

  const { extensions: listed, choices } = readExtensions(input, {
    source,
    builtins,
  });

  const extensions = flatMap(listed, (option) => {
    return isString(option) ? [] : [option];
  });

  await checkCompatibility(extensions);

  const registered = [...builtins, ...extensions];

  const packages = new Map<PackageName, Extension>();

  for (const name of filter(listed, (option) => isString(option))) {
    packages.set(
      name,
      await loadPackageExtension(name, {
        root,
        source,
        extensions: registered,
        missing,
        statement: choices.get(name)?.statement,
      }),
    );
  }

  return createProjectConfig({
    root,
    raw: input,
    configFile: file,
    builtins,
    packages,
    readFiles,
    reporter,
  });
}
