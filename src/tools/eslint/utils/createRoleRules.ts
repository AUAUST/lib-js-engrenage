import type { Linter, Rule } from "eslint";

import { isFunction, isObject } from "@auaust/toolkit";
import { entries, getOwn, keys, values } from "@auaust/toolkit/object";

import { pluginName, rolesPluginName } from "#tools/eslint/constants.ts";
import { analyzeImports } from "#tools/eslint/utils/analyzeImports.ts";
import type { ImportEdge } from "#batiment/structure/index.ts";
import type { ImportGraph } from "#tools/eslint/apis/ImportGraph.ts";
import type { RoleRule } from "#tools/eslint/ports/RoleRule.ts";
import type { Config } from "#tools/eslint/types/Config.ts";
import type { Plugin } from "#tools/eslint/types/Plugin.ts";
import type { RoleRuleLoaders } from "#tools/eslint/types/RoleRuleLoaders.ts";
import type { RuleModule } from "#tools/eslint/types/RuleModule.ts";

function isRoleRule(value: unknown): value is RoleRule {
  return (
    isObject(value) &&
    "rule" in value &&
    isObject(value.rule) &&
    "create" in value.rule &&
    isFunction(value.rule.create)
  );
}

export async function createRoleRules(
  graph: ImportGraph,
  loaders: RoleRuleLoaders,
): Promise<{
  readonly plugin: Plugin;
  readonly configs: readonly Config[];
}> {
  const { structure, entities } = graph;
  const modules: Record<string, RuleModule> = {};
  const configs: Config[] = [];

  function wrap({ rule }: RoleRule): RuleModule {
    return {
      ...(rule.meta === undefined ? {} : { meta: rule.meta }),
      create(context) {
        const entity = entities.entityOf(context.filename);

        if (entity?.namespace === undefined) {
          return {};
        }

        const environment = getOwn(structure, entity.namespace);

        if (environment === undefined) {
          return {};
        }

        function importOf(node: Rule.Node, specifier: string): ImportEdge {
          return analyzeImports(graph, context).edgeOf(node, specifier);
        }

        return rule.create(
          context,
          entity,
          {
            indexFile: environment.indexFile,
            entryFile: environment.entryFile,
          },
          {
            entityOf: entities.entityOf,
            importOf,
          },
        );
      },
    };
  }

  async function register(role: string, key: string): Promise<string> {
    const name = `${role}/${key}`;

    if (modules[name] === undefined) {
      const loaded: unknown = await getOwn(loaders, role)?.[key]?.();

      if (!isRoleRule(loaded)) {
        throw new Error(
          `The role rule ${name} loads no rule; create it with defineRoleRule`,
        );
      }

      modules[name] = wrap(loaded);
    }

    return `${rolesPluginName}/${name}`;
  }

  for (const environment of values(structure)) {
    if (environment === undefined) {
      continue;
    }

    for (const [role, { contract, files, ignores }] of entries(
      environment.roles,
    )) {
      const ruleKeys = keys(getOwn(loaders, role) ?? {});

      if (
        (contract.rules === undefined && ruleKeys.length === 0) ||
        files.length === 0
      ) {
        continue;
      }

      const rules: Linter.RulesRecord = { ...contract.rules };

      for (const key of ruleKeys) {
        rules[await register(role, key)] = "error";
      }

      configs.push({
        name: `${pluginName}/roles/${environment.name}/${role}`,
        files: [...files],
        ignores: [...ignores],
        rules,
      });
    }
  }

  return {
    plugin: { rules: modules },
    configs,
  };
}
