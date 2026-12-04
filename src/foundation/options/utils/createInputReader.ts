import { applyInputDefaults } from "#foundation/options/utils/applyInputDefaults.ts";
import { findValueOrigin } from "#foundation/options/utils/findValueOrigin.ts";
import { validate } from "#foundation/options/utils/validate.ts";
import type { InputReader } from "#foundation/options/apis/InputReader.ts";
import type { Resolver } from "#foundation/options/apis/Resolver.ts";
import type { Declaration } from "#foundation/options/ports/Declaration.ts";
import type { WarningReporter } from "#foundation/options/ports/WarningReporter.ts";
import type { InputLayer } from "#foundation/options/types/InputLayer.ts";
import type { ValueOrigin } from "#foundation/options/types/ValueOrigin.ts";

interface ValidatedInput {
  readonly value: unknown;
  readonly layers: readonly InputLayer[];
  readonly origins: ReadonlyMap<string, string>;
}

/**
 * Validates each named input of `input` against a declaration, caching the result
 * per declaration once valid.
 */
export function createInputReader<Context>(
  input: Readonly<Record<string, unknown>>,
  {
    source,
    defaults,
    reporter,
  }: {
    /**
     * Where the input comes from, such as a config file, named in
     * validation messages.
     */
    source: string | undefined;
    /**
     * The default layers of an input name, highest precedence first.
     */
    defaults:
      | ((
          name: string,
          reader: Resolver<Context>,
        ) => Promise<readonly InputLayer[]>)
      | undefined;
    /**
     * Receives the warnings from applying default layers.
     */
    reporter: WarningReporter;
  },
): InputReader<Context> {
  const inputs = new Map<
    string,
    Map<Declaration<unknown, unknown, unknown>, Promise<ValidatedInput>>
  >();

  async function validateInput(
    name: string,
    declaration: Declaration<unknown, unknown, unknown>,
    reader: Resolver<Context>,
  ): Promise<ValidatedInput> {
    const layers = defaults === undefined ? [] : await defaults(name, reader);

    const {
      value,
      origins,
    } = applyInputDefaults(input[name], name, layers, reporter);

    function locate(path: string): string | undefined {
      const origin = findValueOrigin(
        input[name],
        name,
        path === "" ? name : `${name}.${path}`,
        layers,
        origins,
      );

      return origin.layer === "default" ? origin.name : undefined;
    }

    const validated = validate(
      declaration.schema,
      value,
      source === undefined ? `${name} config` : `${name} config in ${source}`,
      locate,
    );

    return {
      value: validated,
      layers,
      origins,
    };
  }

  function readValidated(
    name: string,
    declaration: Declaration<unknown, unknown, unknown>,
    reader: Resolver<Context>,
  ): Promise<ValidatedInput> {
    const validated = inputs.get(name) ?? new Map();

    const cached = validated.get(declaration);

    if (cached !== undefined) {
      return cached;
    }

    const pending = validateInput(name, declaration, reader);

    validated.set(declaration, pending);
    inputs.set(name, validated);

    pending.catch(() => {
      if (validated.get(declaration) === pending) {
        validated.delete(declaration);
      }
    });

    return pending;
  }

  async function read(
    name: string,
    declaration: Declaration<unknown, unknown, unknown>,
    reader: Resolver<Context>,
  ): Promise<unknown> {
    const { value } = await readValidated(name, declaration, reader);

    return value;
  }

  async function origin(
    name: string,
    path: string,
    declaration: Declaration<unknown, unknown, unknown>,
    reader: Resolver<Context>,
  ): Promise<ValueOrigin> {
    const { layers, origins } = await readValidated(name, declaration, reader);

    return findValueOrigin(input[name], name, path, layers, origins);
  }

  return { read, origin };
}
