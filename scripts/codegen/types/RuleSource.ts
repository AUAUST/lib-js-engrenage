import type { Plugin } from "#tools/eslint";

export interface RuleSource {
  name: string;
  prefix: string;
  plugin: Plugin;
}
