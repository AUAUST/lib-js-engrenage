import {
  isNonEmptyArray,
  isNotString,
  isObject,
  isPlainObject,
} from "@auaust/toolkit";
import { filter, flatMap, includes, join, map } from "@auaust/toolkit/array";
import { entries, getOwn, hasOwn, keys } from "@auaust/toolkit/object";
import { endsWith, startsWith } from "@auaust/toolkit/string";

import {
  defaultPacks,
  packFields,
  typeCheckedSuffix,
} from "#tools/eslint/constants";
import { isInfoRule } from "#tools/eslint/utils/isInfoRule.ts";
import type {
  LintLibrary,
  LintPack,
  Plugin,
  RuleFiles,
  Rules,
} from "#tools/eslint/types";

function isTypeAware(plugin: Plugin, rule: string): boolean {
  const { meta } = plugin.rules?.[rule] ?? {};

  // @debt ESLint types a rule's `docs` without the `requiresTypeChecking` field typescript-eslint established
  const docs: object = meta?.docs ?? {};

  return "requiresTypeChecking" in docs && docs.requiresTypeChecking === true;
}

function findRule(
  plugin: Plugin,
  prefix: string,
  id: string,
): string | undefined {
  const rule = startsWith(id, `${prefix}/`)
    ? id.slice(prefix.length + 1)
    : undefined;

  return rule !== undefined && hasOwn(plugin.rules ?? {}, rule)
    ? rule
    : undefined;
}

function checkRules(
  plugin: Plugin,
  {
    prefix,
    name,
    rules,
    built,
  }: { prefix: string; name: string; rules: Rules; built: boolean },
): readonly string[] {
  return flatMap(entries<Rules>(rules), ([id, entry]) => {
    const rule = findRule(plugin, prefix, id);

    if (rule === undefined) {
      return [`its pack "${name}" sets "${id}", which is no rule of it`];
    }

    const findings: string[] = [];

    if (isTypeAware(plugin, rule) && !endsWith(name, typeCheckedSuffix)) {
      findings.push(
        `its pack "${name}" sets the type-aware rule "${id}", which only "${name}${typeCheckedSuffix}" can`,
      );
    }

    if (!built && isInfoRule(entry)) {
      findings.push(
        `its pack "${name}" sets "${id}" to "info", which only a plugin an extension object builds from the config can`,
      );
    }

    return findings;
  });
}

/**
 * Reads the plugin `extension` contributes by the pack convention, `built` from
 * a scope's config or loaded as is.
 *
 * @throws {Error} The plugin breaks the convention, or `ruleFiles`, `rulesBeside`
 * or `rulesByRole` names a rule it lacks.
 */
export function readLintLibrary(
  extension: string,
  loaded: unknown,
  {
    built,
    ruleFiles = {},
    rulesBeside = {},
    rulesByRole = {},
  }: {
    built: boolean;
    ruleFiles?: Readonly<Record<string, RuleFiles>> | undefined;
    rulesBeside?: Readonly<Record<string, Rules>> | undefined;
    rulesByRole?: Readonly<Record<string, Rules>> | undefined;
  },
): LintLibrary {
  const findings: string[] = [];

  // @debt the module comes from another package, so its shape is checked by hand here and ESLint checks its rules
  const plugin = (isObject(loaded) ? loaded : {}) as Plugin;

  const prefix = plugin.meta?.namespace;

  if (isNotString(prefix) || prefix === "") {
    throw new Error(
      `Invalid lint plugin of "${extension}": its default export is no ESLint plugin naming its prefix in meta.namespace`,
    );
  }

  const packs: Record<string, LintPack> = {};

  for (const [name, config] of entries<Readonly<Record<string, unknown>>>(
    plugin.configs ?? {},
  )) {
    if (!isPlainObject(config) || !isPlainObject(config.rules)) {
      findings.push(`its pack "${name}" is no object holding rules`);

      continue;
    }

    const extra = filter(keys(config), (key) => !includes(packFields, key));

    if (isNonEmptyArray(extra)) {
      findings.push(
        `its pack "${name}" sets ${join(extra, ", ")}, while a pack holds only rules`,
      );
    }

    // @debt ESLint validates each rule entry when it receives the config
    const rules = config.rules as Rules;

    findings.push(
      ...checkRules(plugin, {
        prefix,
        name,
        rules,
        built,
      }),
    );

    const isTypeChecked = endsWith(name, typeCheckedSuffix);

    const base = isTypeChecked
      ? name.slice(0, -typeCheckedSuffix.length)
      : name;

    packs[base] = {
      ...(getOwn(packs, base) ?? {
        rules: {},
        typeChecked: {},
      }),
      [isTypeChecked ? "typeChecked" : "rules"]: rules,
    };
  }

  const [mistakes, preferences] = map(defaultPacks, (name) => {
    const pack = getOwn(packs, name);

    return new Set(keys({ ...pack?.rules, ...pack?.typeChecked }));
  });

  for (const rule of mistakes?.intersection(preferences ?? new Set()) ?? []) {
    findings.push(
      `its packs ${join(defaultPacks, " and ")} both set "${rule}"`,
    );
  }

  for (const id of keys(ruleFiles)) {
    if (findRule(plugin, prefix, id) === undefined) {
      findings.push(
        `its entry states files for "${id}", which is no rule of it`,
      );
    }
  }

  for (const [beside, rules] of entries(rulesBeside)) {
    for (const id of keys(rules)) {
      if (findRule(plugin, prefix, id) === undefined) {
        findings.push(
          `its entry sets "${id}" beside "${beside}", which is no rule of it`,
        );
      }
    }
  }

  for (const [role, rules] of entries(rulesByRole)) {
    for (const [id, entry] of entries<Rules>(rules)) {
      if (findRule(plugin, prefix, id) === undefined) {
        findings.push(
          `its entry sets "${id}" for the role "${role}", which is no rule of it`,
        );
      }

      if (!built && isInfoRule(entry)) {
        findings.push(
          `its entry sets "${id}" to "info" for the role "${role}", which only a plugin an extension object builds from the config can`,
        );
      }
    }
  }

  if (isNonEmptyArray(findings)) {
    throw new Error(
      `Invalid lint plugin of "${extension}":\n${join(findings, "\n")}`,
    );
  }

  return {
    extension,
    prefix,
    plugin,
    packs,
    ruleFiles,
    rulesBeside,
    rulesByRole,
  };
}
