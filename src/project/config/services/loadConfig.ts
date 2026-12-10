import { assign } from "@auaust/toolkit/object";

import { resolve } from "#foundation/filesystem";
// @debt reads the run context through the whole `nexus/cli` surface, loading the command engine into every config load outside a run
import { findRunContext } from "#nexus/cli";
import { createConsoleReporter, type Reporter } from "#nexus/reports";
import { createProjectConfig } from "#project/config/operations/createProjectConfig.ts";
import { readRawConfig } from "#project/config/operations/readRawConfig.ts";
import type { LoadedConfig } from "#project/config/types";
import type { Directory } from "#types";

const defaultReporter = createConsoleReporter();

const loadedConfigs = new Map<
  Directory,
  WeakMap<Reporter, Promise<LoadedConfig>>
>();

// @debt `pendingConfigs` and `roots` keep an entry per directory ever loaded for the process's lifetime, the pending one an empty `WeakMap` once its reads settle
const pendingConfigs = new Map<
  Directory,
  WeakMap<Reporter, Promise<LoadedConfig>>
>();

const roots = new Map<Directory, Directory>();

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

function entriesOf(
  cache: Map<Directory, WeakMap<Reporter, Promise<LoadedConfig>>>,
  directory: Directory,
): WeakMap<Reporter, Promise<LoadedConfig>> {
  const existing = cache.get(directory);

  if (existing !== undefined) {
    return existing;
  }

  const created = new WeakMap<Reporter, Promise<LoadedConfig>>();

  cache.set(directory, created);

  return created;
}

async function readConfig(
  start: Directory,
  searchParents: boolean,
  reporter: Reporter,
): Promise<LoadedConfig> {
  const { root, configFile, raw } = await readRawConfig(start, {
    searchParents,
  });

  if (configFile === undefined) {
    warnMissingConfig(root, reporter);
  }

  roots.set(start, root);

  const loaded = entriesOf(loadedConfigs, root);
  const cached = loaded.get(reporter);

  if (cached !== undefined) {
    return cached;
  }

  const created = createProjectConfig({
    root,
    raw,
    configFile,
    reporter,
  });

  loaded.set(reporter, Promise.resolve(created));

  return created;
}

function load(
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
  const start = resolve(cwd);
  const root = searchParents ? roots.get(start) : start;

  const loaded = root === undefined
    ? undefined
    : loadedConfigs.get(root)?.get(reporter);

  if (loaded !== undefined) {
    return loaded;
  }

  const pending = entriesOf(pendingConfigs, start);
  const reading = pending.get(reporter);

  if (reading !== undefined) {
    return reading;
  }

  const read = readConfig(start, searchParents, reporter).finally(() => {
    pending.delete(reporter);
  });

  pending.set(reporter, read);

  return read;
}

// @debt a read pending when `refresh` runs still caches the config it read before the refresh
/**
 * Drops the configs loaded for `root` under every reporter, so the next
 * load reads it again.
 */
function refresh(root: Directory): void {
  loadedConfigs.delete(root);

  for (const [start, found] of roots) {
    if (found === root) {
      roots.delete(start);
    }
  }
}

/**
 * Loads the config of the project holding `cwd`, the process's by default: the
 * nearest directory upwards with an engrenage config file or `package.json`,
 * else `cwd`; warns once per root and reporter without a config file. Sections
 * validate only when resolved. Memoized per reporter and root, concurrent
 * loads sharing one read.
 *
 * @throws When the config file exports no object.
 * @stable
 */
export const loadConfig = assign(load, {
  refresh,
});
