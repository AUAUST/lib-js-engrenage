import { some } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import {
  installLifecycleScripts,
  pnpmBuiltins,
  yieldingBuiltins,
} from "#tools/pnpm/constants";
import type { ScriptPromise } from "#project/package";

function findBuiltin(name: string): string | undefined {
  for (const [builtin, aliases] of entries(pnpmBuiltins)) {
    if (builtin === name) {
      return some(yieldingBuiltins, (yielding) => yielding === builtin)
        ? undefined
        : `pnpm's builtin \`${builtin}\``;
    }

    if (some(aliases, (alias) => alias === name)) {
      return `pnpm's builtin \`${builtin}\`, of which \`${name}\` is an alias`;
    }
  }
}

/**
 * Why pnpm breaks the `promise` of the script `name`: an install lifecycle name,
 * or, for `pnpm <name>`, a builtin or alias run instead.
 *
 * @returns `undefined` when pnpm runs the script as promised.
 */
export function explainReservedScript(
  name: string,
  promise: ScriptPromise,
): string | undefined {
  if (some(installLifecycleScripts, (lifecycle) => lifecycle === name)) {
    return `pnpm runs \`${name}\` as an install lifecycle script whenever the package is installed`;
  }

  if (promise === "pnpm run <name>") {
    return;
  }

  const builtin = findBuiltin(name);

  return builtin === undefined
    ? undefined
    : `\`pnpm ${name}\` runs ${builtin} instead of the script`;
}
