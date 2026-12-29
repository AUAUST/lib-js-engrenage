import { createRequire } from "node:module";

import { once } from "@auaust/toolkit";

import type { Plugin } from "#tools/eslint/types";

function deferPlugin(name: string): Plugin {
  const read = once((): Plugin => {
    const load = createRequire(import.meta.url);

    // @debt `require` types what it loads as `any`, so each plugin's shape rests on its package
    const loaded = load(name) as Plugin & { default?: Plugin };

    return loaded.default ?? loaded;
  });

  return {
    get meta() {
      return read().meta ?? {};
    },
    get configs() {
      return read().configs ?? {};
    },
    get rules() {
      return read().rules ?? {};
    },
  };
}

/**
 * Creates the upstream plugins, by prefix, that load only once one of their
 * members is read.
 */
export function createUpstreamPlugins(): Readonly<Record<string, Plugin>> {
  return {
    "perfectionist": deferPlugin("eslint-plugin-perfectionist"),
    "sonarjs": deferPlugin("eslint-plugin-sonarjs"),
    "unicorn": deferPlugin("eslint-plugin-unicorn"),
    "unused-imports": deferPlugin("eslint-plugin-unused-imports"),
  };
}
