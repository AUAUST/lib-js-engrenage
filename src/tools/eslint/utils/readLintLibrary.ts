import type { Linter } from "eslint";

import { isObject, isPlainObject, isString } from "@auaust/toolkit";
import { flatMap, isNonEmptyArray } from "@auaust/toolkit/array";
import { entries, getOwn, hasOwn, keys } from "@auaust/toolkit/object";

import {
  defaultPacks,
  packFields,
  typeCheckedSuffix,
} from "#tools/eslint/constants";
import type { LintLibrary, LintPack, Plugin } from "#tools/eslint/types";

function isTypeAware(plugin: Plugin, rule: string): boolean {
  const { meta } = plugin.rules?.[rule] ?? {};

  // @debt ESLint types a rule's `docs` without the `requiresTypeChecking` field typescript-eslint established
  const docs: object = meta?.docs ?? {};

  return "requiresTypeChecking" in docs && docs.requiresTypeChecking === true;
}

function checkRules(
  plugin: Plugin,
  prefix: string,
  name: string,
  rules: Readonly<Record<string, unknown>>,
): readonly string[] {
  return flatMap(keys(rules), (id) => {
    const rule = id.startsWith(`${prefix}/`)
      ? id.slice(prefix.length + 1)
      : undefined;

    if (rule === undefined || !hasOwn(plugin.rules ?? {}, rule)) {
      return [`its pack "${name}" sets "${id}", which is no rule of it`];
    }

    return isTypeAware(plugin, rule) && !name.endsWith(typeCheckedSuffix)
      ? [
          `its pack "${name}" sets the type-aware rule "${id}", which only "${name}${typeCheckedSuffix}" can`,
        ]
      : [];
  });
}

/**
 * Reads the plugin `extension` contributes by the pack convention.
 *
 * @throws {Error} The plugin breaks the convention.
 */
export function readLintLibrary(
  extension: string,
  loaded: unknown,
): LintLibrary {
  const findings: string[] = [];

  // @debt the module comes from another package, so its shape is checked by hand here and ESLint checks its rules
  const plugin = (isObject(loaded) ? loaded : {}) as Plugin;

  const prefix = plugin.meta?.namespace;

  if (!isString(prefix) || prefix === "") {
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

    const extra = keys(config).filter((key) => !packFields.includes(key));

    if (isNonEmptyArray(extra)) {
      findings.push(
        `its pack "${name}" sets ${extra.join(", ")}, while a pack holds only rules`,
      );
    }

    findings.push(...checkRules(plugin, prefix, name, config.rules));

    // @debt ESLint validates each rule entry when it receives the config
    const rules = config.rules as Linter.RulesRecord;

    const isTypeChecked = name.endsWith(typeCheckedSuffix);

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

  const [mistakes, preferences] = defaultPacks.map((name) => {
    const pack = getOwn(packs, name);

    return new Set(keys({ ...pack?.rules, ...pack?.typeChecked }));
  });

  for (const rule of mistakes?.intersection(preferences ?? new Set()) ?? []) {
    findings.push(`its packs ${defaultPacks.join(" and ")} both set "${rule}"`);
  }

  if (isNonEmptyArray(findings)) {
    throw new Error(
      `Invalid lint plugin of "${extension}":\n${findings.join("\n")}`,
    );
  }

  return {
    extension,
    prefix,
    plugin,
    packs,
  };
}
