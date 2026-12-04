import type { Plugin } from "#tools/eslint/index.ts";

export interface RuleSource {
  name: string;
  prefix: string;
  plugin: Plugin;
}
