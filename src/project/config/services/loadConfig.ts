import { findRunContext } from "@auaust/extendo";
import { createConsoleReporter, type Reporter } from "@auaust/extendo/reports";
import { getOrSet } from "@auaust/toolkit/maplike";
import { assign } from "@auaust/toolkit/object";
import { addIfAbsent } from "@auaust/toolkit/setlike";
import type { FoundConfig } from "@auaust/nexus/config";

import { resolve } from "#foundation/filesystem";
import { createRawConfigLoader } from "#project/config/factories/createRawConfigLoader.ts";
import { createReadFiles } from "#project/config/factories/createReadFiles.ts";
import { composeConfig } from "#project/config/operations/composeConfig.ts";
import type { ReadFiles } from "#project/config/apis";
import type { LoadedConfig, RawConfig } from "#project/config/types";
import type { Directory } from "#types";

const defaultReporter = createConsoleReporter();

const loader = createRawConfigLoader();

interface CreatedConfigs {
  readonly readFiles: ReadFiles;
  readonly byReporter: WeakMap<Reporter, Promise<LoadedConfig>>;
}

const createdConfigs = new WeakMap<FoundConfig<RawConfig>, CreatedConfigs>();

// @debt keeps each root warned about for the reporter's lifetime
const warnedRoots = new WeakMap<Reporter, Set<Directory>>();

function warnMissingConfig(root: Directory, reporter: Reporter): void {
  const warned = warnedRoots.get(reporter) ?? new Set<Directory>();

  if (!addIfAbsent(warned, root)) {
    return;
  }

  warnedRoots.set(reporter, warned);

  reporter.warn(`No engrenage config found in ${root}, using defaults`);
}

async function createOnce(
  found: FoundConfig<RawConfig>,
  { reporter, since }: { reporter: Reporter; since: number },
): Promise<LoadedConfig> {
  const {
    readFiles,
    byReporter,
  } = getOrSet(createdConfigs, found, (): CreatedConfigs => {
    return { readFiles: createReadFiles(), byReporter: new WeakMap() };
  });

  const existing = byReporter.get(reporter);

  if (existing !== undefined) {
    return existing;
  }

  if (found.file === undefined) {
    warnMissingConfig(found.root, reporter);
  }

  const creating = composeConfig(found, {
    reporter,
    readFiles,
    since,
  });

  byReporter.set(reporter, creating);

  try {
    return await creating;
  } catch (error) {
    loader.refresh(found.root);

    throw error;
  }
}

interface LoadOptions {
  /**
   * Whether to look upwards from `cwd` for the project root; `false` takes
   * `cwd` as the root.
   */
  searchParents?: boolean;
  /**
   * Where the config reports; by default the running program's reporter, else a
   * shared console reporter.
   */
  reporter?: Reporter;
}

async function load(
  cwd: Directory | URL = process.cwd(),
  {
    searchParents = true,
    reporter = findRunContext()?.reporter ?? defaultReporter,
  }: LoadOptions = {},
): Promise<LoadedConfig> {
  const since = Date.now();

  const found = await loader.load(resolve(cwd), { searchParents });

  return createOnce(found, { reporter, since });
}

/**
 * Drops the configs loaded for `root` under every reporter, so the next
 * load reads it again.
 */
function refresh(root: Directory): void {
  loader.refresh(root);
}

/**
 * Loads the config as `loadConfig` does, first dropping the one held when a file
 * it read has changed on disk. Modules its config file imports are not among them.
 */
async function current(
  cwd: Directory | URL = process.cwd(),
  options: LoadOptions = {},
): Promise<LoadedConfig> {
  const { searchParents = true } = options;

  await load(cwd, options);

  const held = await loader.load(resolve(cwd), { searchParents });

  if (
    (await createdConfigs.get(held)?.readFiles.haveChanged()) === true &&
    (await loader.load(resolve(cwd), { searchParents })) === held
  ) {
    loader.refresh(held.root);
  }

  return load(cwd, options);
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
  current,
  refresh,
});
