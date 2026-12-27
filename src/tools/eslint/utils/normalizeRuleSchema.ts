import { isArray, isPlainObject, isString } from "@auaust/toolkit";
import { filter, map, some } from "@auaust/toolkit/array";

const branchKeywords = ["anyOf", "oneOf"];

function requiredOf(schema: Record<string, unknown>): unknown[] {
  return isArray(schema.required) ? schema.required : [];
}

function mergeRequirementBranches(
  schema: Record<string, unknown>,
  keyword: string,
): Record<string, unknown> {
  const { [keyword]: alternatives, ...base } = schema;

  if (base.properties == null || !isArray(alternatives)) {
    return schema;
  }

  const branches = filter(alternatives, isPlainObject);

  if (
    branches.length !== alternatives.length ||
    some(branches, (branch) => branch.properties != null)
  ) {
    return schema;
  }

  return {
    [keyword]: map(branches, (branch) => {
      return {
        ...base,
        ...branch,
        required: [...requiredOf(base), ...requiredOf(branch)],
      };
    }),
  };
}

function normalizeSchemaNode(
  schema: Record<string, unknown>,
): Record<string, unknown> {
  if (isString(schema.$ref)) {
    return {
      $ref: schema.$ref,
    };
  }

  return branchKeywords.reduce(mergeRequirementBranches, schema);
}

export function normalizeRuleSchema<Schema>(schema: Schema): Schema {
  if (schema == null) {
    return schema;
  }

  return JSON.parse(JSON.stringify(schema), (_key, value: unknown) => {
    return isPlainObject(value) ? normalizeSchemaNode(value) : value;
  });
}
