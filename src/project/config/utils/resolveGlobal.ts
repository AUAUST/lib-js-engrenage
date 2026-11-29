import { defaultGlobalScope } from "#project/config/constants";
import { isDeclaration } from "#project/config/utils/isDeclaration";
import { isDefinition } from "#project/config/utils/isDefinition";
import { serialize } from "#project/config/utils/serialize";
import type { JsonValue } from "#foundation/json/index";
import type { ResolvedGlobal } from "#project/config/types/ResolvedGlobal";

export function resolveGlobal(input: unknown): ResolvedGlobal {
  if (isDeclaration(input)) {
    return {
      kind: "declaration",
      type: input.type,
      description: input.description,
    };
  }

  const definition = isDefinition(input) ? input : undefined;

  const expression = serialize(
    definition === undefined ? input : definition.value,
  );

  const value: JsonValue = JSON.parse(expression);

  return {
    kind: "definition",
    expression,
    value,
    exact: definition?.exact ?? false,
    type: definition?.type,
    scope: definition?.scope ?? defaultGlobalScope,
    description: definition?.description,
  };
}
