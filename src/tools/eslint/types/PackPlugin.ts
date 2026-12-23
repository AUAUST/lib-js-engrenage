import type { ConfigObject } from "#tools/eslint/types/ConfigObject.ts";
import type { Plugin } from "#tools/eslint/types/Plugin.ts";

/**
 * An ESLint plugin built from a scope's config, whose packs also accept
 * the `info` severity.
 *
 * @experimental
 */
export interface PackPlugin extends Omit<Plugin, "configs"> {
  readonly configs?: Readonly<
    Record<string, Pick<ConfigObject, "name" | "plugins" | "rules">>
  >;
}
