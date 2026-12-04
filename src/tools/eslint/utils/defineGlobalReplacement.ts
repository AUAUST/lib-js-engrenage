import { join } from "@auaust/toolkit/array";

import { defineReplacement } from "#tools/eslint/utils/defineReplacement.ts";
import type { Convention } from "#tools/eslint/ports/Convention.ts";

function createSelector(
  name: string,
  properties: readonly string[] | undefined,
): string {
  function identifier(path: string): string {
    return `[${path}.type='Identifier'][${path}.name='${name}']`;
  }

  const pattern = properties === undefined
    ? undefined
    : `/^(${join(properties, "|")})$/`;

  const accessed = pattern === undefined
    ? ""
    : `:matches([computed=false][property.name=${pattern}], [computed=true][property.value=${pattern}])`;

  const destructured = pattern === undefined
    ? ""
    : ` > Property[key.name=${pattern}]`;

  return [
    `MemberExpression${identifier("object")}${accessed}`,
    `VariableDeclarator${identifier("init")} > ObjectPattern${destructured}`,
    `AssignmentExpression${identifier("right")} > ObjectPattern${destructured}`,
  ].join(", ");
}

function createTarget(
  name: string,
  properties: readonly string[] | undefined,
): string {
  const [property, ...others] = properties ?? [];

  return property === undefined || others.length > 0
    ? `\`${name}.*\``
    : `\`${name}.${property}\``;
}

/**
 * Creates a convention reporting reads of `global`, or of its listed `properties`,
 * by member access or destructuring, with a message naming `replacement`.
 *
 * @experimental
 */
export function defineGlobalReplacement({
  global,
  properties,
  ...forward
}: {
  /**
   * Name of the global to report.
   */
  global: string;
  /**
   * Properties of `global` to report; every read when unset.
   */
  properties?: readonly string[];
  /**
   * How the message names what to use instead.
   */
  replacement: string;
} & Partial<Pick<Convention, "enabled" | "traits" | "requires">>): Convention {
  return defineReplacement({
    selector: createSelector(global, properties),
    target: createTarget(global, properties),
    ...forward,
  });
}
