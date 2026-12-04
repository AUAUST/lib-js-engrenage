import { map } from "@auaust/toolkit/iterable";
import { record, values } from "@auaust/toolkit/object";

import { loadLazy } from "#foundation/modules/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { ConfigSchema } from "#scripts/codegen/types/ConfigSchema.ts";

import * as builtins from "#workflows/builtins/entry.ts";

// @debt `Section` erases its declaration's type, so `ConfigInput` cannot be checked against these sections by type and every reader must assert each declaration is present
export async function composeInputSchemas(
  config: LoadedConfig,
): Promise<Record<string, ConfigSchema>> {
  const owners = new Set<unknown>(values(builtins));

  const declared = await Promise.all(
    config.context.registry
      .list("keys")
      .filter(({ owner }) => owners.has(owner))
      .map(async ({ key, declaration: keyDeclaration }) => {
        const { input } = keyDeclaration;

        if (input === undefined) {
          return [];
        }

        const { declaration } = await loadLazy(keyDeclaration);

        if (declaration === undefined) {
          throw new Error(`Config key ${key} has no declaration`);
        }

        return [
          {
            key,
            input,
            schema: declaration.schema,
          },
        ];
      }),
  );

  const schemas = new Map<string, { key: string; schema: ConfigSchema }>();

  for (const { key, input, schema } of declared.flat()) {
    const known = schemas.get(input);

    if (known === undefined) {
      schemas.set(input, { key, schema });
    } else if (known.schema !== schema) {
      throw new Error(
        `Input "${input}" is declared by keys "${known.key}" and "${key}" with different schemas`,
      );
    }
  }

  return record(
    map([...schemas], ([input, { schema }]) => {
      return [input, schema] as const;
    }),
  );
}
