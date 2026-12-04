import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { isString } from "@auaust/toolkit";
import { map } from "@auaust/toolkit/array";
import { assign } from "@auaust/toolkit/object";

import { createScopeFinder } from "#batiment/scopes/index.ts";
import { relativeWithin, resolve } from "#foundation/filesystem/index.ts";
import { loadConfig } from "#project/config/operations/loadConfig.ts";
import type { Definer } from "#project/config/apis/Definer.ts";
import type { LoadedConfig } from "#project/config/types/LoadedConfig.ts";
import type { Directory } from "#types/Directory.ts";

function directoryOf(root: Directory | URL): Directory {
  if (isString(root)) {
    return root;
  }

  const path = fileURLToPath(root);

  return root.pathname.endsWith("/") ? path : dirname(path);
}

async function loadScopeConfig(cwd: Directory): Promise<LoadedConfig> {
  const directory = resolve(cwd);

  const config = await loadConfig(directory);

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
  }: {
    /**
     * Resolves the scope holding the directory, a workspace's own config, instead
     * of its project root's.
     */
    scoped?: boolean;
  } = {},
): Definer<Args, Result> {
  /** @effectful */
  function loadAt(directory?: Directory): Promise<LoadedConfig> {
    return scoped
      ? loadScopeConfig(directory ?? process.cwd())
      : loadConfig(directory);
  }

  // @debt an unbound definer, and Prettier's `package.json` reference, load the config of `process.cwd()`, not of the project owning the tool config file
  /** @effectful */
  function unbound(...args: Args): Result {
    return define(() => loadAt(), ...args);
  }

  return assign(unbound, {
    at(root: Directory | URL) {
      const directory = directoryOf(root);

      /** @effectful */
      function bound(...args: Args): Result {
        return define(() => loadAt(directory), ...args);
      }

      return bound;
    },
  });
}
