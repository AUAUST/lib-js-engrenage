import type { Plugin } from "#tools/prettier/types/Plugin.ts";

export type Parser = NonNullable<Plugin["parsers"]>[string];
