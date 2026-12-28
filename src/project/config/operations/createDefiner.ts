import { map } from "@auaust/toolkit/array";

import { createScopeFinder } from "#batiment/scopes";
import { createRootedDefiner, type Definer } from "#foundation/config";
import { relativeWithin, resolve } from "#foundation/filesystem";
import { loadConfig } from "#project/config/services/loadConfig.ts";
import type { LoadedConfig } from "#project/config/types";
import type { Directory } from "#types";

async function loadScopeConfig(
  cwd: Directory,
  load: (cwd?: Directory) => Promise<LoadedConfig>,
): Promise<LoadedConfig> {
  const directory = resolve(cwd);

  const config = await load(directory);

  const context = await config.resolve("structure.context");

  const { workspaces } = await context.discover();

  const findScope = createScopeFinder(map(workspaces, ({ dir }) => dir));

  return config.context.scope(
    findScope(relativeWithin(config.context.root, directory)),
  );
}

/**
 * Creates a definer running `define` with a `load` resolving the config of the
 * working directory at load time, its `at(root)` with the config of the project
 * holding `root`: a directory, or a file URL such as `import.meta.url`. A scoped
 * definer resolves the scope holding that directory instead.
 *
 * @pure
 */
export function createDefiner<Args extends readonly unknown[], Result>(
  define: (load: () => Promise<LoadedConfig>, ...args: Args) => Result,
  {
    scoped = false,
    current = false,
  }: {
    /**
     * Resolves the scope holding the directory, a workspace's own config, instead
     * of its project root's.
     */
    scoped?: boolean;
    /**
     * Reloads the config when a file it read has changed, for a tool config a
     * long-lived process builds again.
     */
    current?: boolean;
  } = {},
): Definer<Args, Result> {
  /** @effectful */
  function loadAt(directory?: Directory): Promise<LoadedConfig> {
    const load = current ? loadConfig.current : loadConfig;

    return scoped
      ? loadScopeConfig(directory ?? process.cwd(), load)
      : load(directory);
  }

  // @debt an unbound definer, and Prettier's `package.json` reference, load the config of `process.cwd()`, not of the project owning the tool config file
  return createRootedDefiner(define, loadAt);
}
