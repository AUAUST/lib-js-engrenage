import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

import { isString } from "@auaust/toolkit";
import { assign } from "@auaust/toolkit/object";
import { endsWith, startsWith } from "@auaust/toolkit/string";

import type { Definer } from "#foundation/config/apis";
import type { Directory } from "#types";

function directoryOf(root: Directory | URL): Directory {
  if (isString(root) && !startsWith(root, "file:")) {
    return root;
  }

  const url = new URL(root);
  const path = fileURLToPath(url);

  return endsWith(url.pathname, "/") ? path : dirname(path);
}

/**
 * Creates a definer running `define` with a function calling `load` on no
 * directory, its `at(root)` on the directory `root` is or, a file URL such as
 * `import.meta.url`, lies in.
 *
 * @pure
 */
export function createRootedDefiner<
  Loaded,
  Args extends readonly unknown[],
  Result,
>(
  define: (load: () => Promise<Loaded>, ...args: Args) => Result,
  load: (directory?: Directory) => Promise<Loaded>,
): Definer<Args, Result> {
  /** @effectful */
  function unbound(...args: Args): Result {
    return define(() => load(), ...args);
  }

  return assign(unbound, {
    at(root: Directory | URL) {
      const directory = directoryOf(root);

      /** @effectful */
      function bound(...args: Args): Result {
        return define(() => load(directory), ...args);
      }

      return bound;
    },
  });
}
