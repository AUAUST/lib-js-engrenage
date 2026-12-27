import { findRunContext } from "@auaust/extendo";
import { createConsoleReporter, type Reporter } from "@auaust/extendo/reports";
import { loadListedPackage } from "@auaust/nexus/extensions";
import { isPlainObject, isString } from "@auaust/toolkit";
import { flatMap } from "@auaust/toolkit/array";
import { assign } from "@auaust/toolkit/object";
import type { FoundConfig } from "@auaust/nexus/config";

import { findInstalledPackage } from "#foundation/data";
import { resolve } from "#foundation/filesystem";
import { createProjectConfig } from "#project/config/factories/createProjectConfig.ts";
import { createRawConfigLoader } from "#project/config/factories/createRawConfigLoader.ts";
import { checkCompatibility } from "#project/config/operations/checkCompatibility.ts";
import { loadBuiltinExtensions } from "#project/config/operations/loadBuiltinExtensions.ts";
import { readExtensions } from "#project/config/utils/readExtensions.ts";
import type { Extension, LoadedConfig, RawConfig } from "#project/config/types";
import type { Directory, PackageName } from "#types";

const defaultReporter = createConsoleReporter();

const loader = createRawConfigLoader();

const createdConfigs = new WeakMap<
  FoundConfig<RawConfig>,
  WeakMap<Reporter, Promise<LoadedConfig>>
>();

// @debt keeps each root warned about for the reporter's lifetime
const warnedRoots = new WeakMap<Reporter, Set<Directory>>();

function warnMissingConfig(root: Directory, reporter: Reporter): void {
  const warned = warnedRoots.get(reporter) ?? new Set<Directory>();

  if (warned.has(root)) {
    return;
  }

  warned.add(root);
  warnedRoots.set(reporter, warned);

  reporter.warn(`No engrenage config found in ${root}, using defaults`);
}

async function createConfig(
  { root, file, input }: FoundConfig<RawConfig>,
  reporter: Reporter,
): Promise<LoadedConfig> {
  if (!isPlainObject(input)) {
    throw new TypeError(
      `${file ?? root} must export a config object or a function returning one`,
    );
  }

  if (file === undefined) {
    warnMissingConfig(root, reporter);
  }

  const source = file ?? root;

  const builtins = await loadBuiltinExtensions(root);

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

  for (const name of listed.filter((option) => isString(option))) {
    const loaded = await loadListedPackage(name, {
      async find(listed) {
        const found = await findInstalledPackage(listed, { root, source });

        return found && { ...found, root: found.root.href };
      },
      source,
      extensions: registered,
      statement: choices.get(name)?.statement,
    });

    packages.set(name, { ...loaded, root: new URL(loaded.root) });
  }

  return createProjectConfig({
    root,
    raw: input,
    configFile: file,
    builtins,
    packages,
    reporter,
  });
}

async function createOnce(
  found: FoundConfig<RawConfig>,
  reporter: Reporter,
): Promise<LoadedConfig> {
  const created = (
    createdConfigs.get(found) ?? new WeakMap<Reporter, Promise<LoadedConfig>>()
  );

  const existing = created.get(reporter);

  if (existing !== undefined) {
    return existing;
  }

  const creating = createConfig(found, reporter);

  created.set(reporter, creating);
  createdConfigs.set(found, created);

  try {
    return await creating;
  } catch (error) {
    loader.refresh(found.root);

    throw error;
  }
}

async function load(
  cwd: Directory | URL = process.cwd(),
  {
    searchParents = true,
    reporter = findRunContext()?.reporter ?? defaultReporter,
  }: {
    /**
     * Whether to look upwards from `cwd` for the project root; `false` takes
     * `cwd` as the root.
     */
    searchParents?: boolean;
    /**
     * Where the config reports; by default the running program's reporter, else
     * a shared console reporter.
     */
    reporter?: Reporter;
  } = {},
): Promise<LoadedConfig> {
  const found = await loader.load(resolve(cwd), { searchParents });

  return createOnce(found, reporter);
}

/**
 * Drops the configs loaded for `root` under every reporter, so the next
 * load reads it again.
 */
function refresh(root: Directory): void {
  loader.refresh(root);
}

/**
 * Loads the config of the project holding `cwd`, the process's by default: the
 * nearest directory upwards with an engrenage config file or `package.json`,
 * else `cwd`; warns once per root and reporter without one. Sections validate
 * only when resolved. Memoized per reporter for the roots last used.
 *
 * @throws When the config file exports no object, two config files are present,
 * an extension is incompatible, or a listed package is not installed or states
 * no valid contributions.
 * @stable
 */
export const loadConfig = assign(load, {
  refresh,
});
