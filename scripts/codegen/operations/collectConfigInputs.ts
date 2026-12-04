import { isArray, isObject, pascal } from "@auaust/toolkit";
import { entries, values } from "@auaust/toolkit/object";

import { getCoreConfigSchema } from "#scripts/codegen/utils/getCoreConfigSchema.ts";
import { getLazyConfigSchema } from "#scripts/codegen/utils/getLazyConfigSchema.ts";
import { isConfigSchema } from "#scripts/codegen/utils/isConfigSchema.ts";
import { isListAdjustmentSchema } from "#scripts/codegen/utils/isListAdjustmentSchema.ts";
import { isUnionConfigSchema } from "#scripts/codegen/utils/isUnionConfigSchema.ts";
import type { ConfigSchema } from "#scripts/codegen/types/ConfigSchema.ts";
import type { ObjectConfigSchema } from "#scripts/codegen/types/ObjectConfigSchema.ts";
import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

interface Declaration {
  schema: ConfigSchema;
  entries: Readonly<Record<string, unknown>>;
}

interface DeclaredInput {
  name: string;
  domain: Directory;
  declaration: Declaration;
}

type SchemaModules = ReadonlyMap<File, Readonly<Record<string, unknown>>>;

function isDeclaration(value: unknown): value is Declaration {
  return (
    isObject(value) &&
    "schema" in value &&
    isConfigSchema(value.schema) &&
    "entries" in value &&
    isObject(value.entries)
  );
}

function isObjectConfigSchema(
  schema: ConfigSchema,
): schema is ConfigSchema & ObjectConfigSchema {
  return schema.type === "strict_object" || schema.type === "loose_object";
}

function childrenOf(schema: ConfigSchema): ConfigSchema[] {
  if ("pipe" in schema && isArray(schema.pipe)) {
    return [schema.pipe[0]];
  }

  if (isObjectConfigSchema(schema)) {
    return values(schema.entries);
  }

  const target = getLazyConfigSchema(schema);

  if (target !== undefined) {
    return [target];
  }

  return ["wrapped", "item", "key", "value"].flatMap((property) => {
    const child = (schema as unknown as Record<string, unknown>)[property];

    return isConfigSchema(child) ? [child] : [];
  });
}

function countObjects(root: ConfigSchema): Map<ConfigSchema, number> {
  const counts = new Map<ConfigSchema, number>();
  const ancestors = new Set<ConfigSchema>();

  function visit(schema: ConfigSchema) {
    const members = isUnionConfigSchema(schema) && !("pipe" in schema)
      ? schema.options
      : [];

    if (isObjectConfigSchema(schema) && !("pipe" in schema)) {
      const seen = counts.has(schema);

      counts.set(schema, (counts.get(schema) ?? 0) + 1);

      if (seen) {
        return;
      }
    }

    if (ancestors.has(schema)) {
      return;
    }

    ancestors.add(schema);

    for (const child of [...childrenOf(schema), ...members]) {
      visit(child);
    }

    ancestors.delete(schema);
  }

  visit(root);

  return counts;
}

function collectDeclaredInputs(
  modules: SchemaModules,
): Map<ConfigSchema, DeclaredInput> {
  const inputs = new Map<ConfigSchema, DeclaredInput>();

  for (const [file, exported] of modules) {
    const domain = file.slice("src/".length, file.lastIndexOf("/config/"));

    for (const [exportName, value] of entries(exported)) {
      if (
        !isDeclaration(value) ||
        !isObjectConfigSchema(getCoreConfigSchema(value.schema))
      ) {
        continue;
      }

      inputs.set(getCoreConfigSchema(value.schema), {
        name: `${pascal(exportName.replace(/Schema$/, ""))}Input`,
        domain,
        declaration: value,
      });
    }
  }

  return inputs;
}

function selectInputs(
  declared: ReadonlyMap<ConfigSchema, DeclaredInput>,
  sections: Readonly<Record<string, ConfigSchema>>,
  root: ConfigSchema,
  named: ReadonlySet<unknown>,
): Map<ConfigSchema, DeclaredInput> {
  const counts = countObjects(root);

  const selected = new Map<ConfigSchema, DeclaredInput>();

  const wanted = [
    ...values(sections).map(getCoreConfigSchema),
    ...[...counts].filter(([, count]) => count > 1).map(([core]) => core),
  ];

  for (const core of wanted) {
    const input = declared.get(core);

    if (
      core === root ||
      named.has(core) ||
      !isObjectConfigSchema(core) ||
      isListAdjustmentSchema(core)
    ) {
      continue;
    }

    if (input === undefined) {
      throw new Error(
        "A config schema used more than once has no exported declaration to name its interface",
      );
    }

    selected.set(core, input);
  }

  return selected;
}

export function collectConfigInputs(
  modules: SchemaModules,
  sections: Readonly<Record<string, ConfigSchema>>,
  root: ConfigSchema,
  named: ReadonlySet<unknown>,
) {
  return selectInputs(collectDeclaredInputs(modules), sections, root, named);
}
