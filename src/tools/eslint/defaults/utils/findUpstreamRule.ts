import { importX } from "eslint-plugin-import-x";
import { builtinRules } from "eslint/use-at-your-own-risk";
import { plugin as typescript } from "typescript-eslint";

import { once } from "@auaust/toolkit";

import { createUpstreamPlugins } from "#tools/eslint/operations/createUpstreamPlugins.ts";
import type { Plugin, RuleModule } from "#tools/eslint/types";

const loadedPlugins: Readonly<Record<string, Plugin>> = {
  "@typescript-eslint": typescript,
  "import-x": importX,
};

// @debt reading a rule may load its package, an effect the utils role forbids and lint does not see through `once`; rule modules call `replaceRule` while evaluated, so it cannot move to an operation
const readDeferredPlugins = once(createUpstreamPlugins);

function findRule(id: string): RuleModule | undefined {
  const separator = id.lastIndexOf("/");

  if (separator === -1) {
    return builtinRules.get(id);
  }

  const prefix = id.slice(0, separator);

  const plugin = loadedPlugins[prefix] ?? readDeferredPlugins()[prefix];

  return plugin?.rules?.[id.slice(separator + 1)];
}

export function findUpstreamRule(id: string): RuleModule {
  const rule = findRule(id);

  if (rule === undefined) {
    throw new Error(`Unknown upstream ESLint rule "${id}"`);
  }

  return rule;
}
