import { cacheAsync, memoize } from "@auaust/toolkit/function";
import { getOwn } from "@auaust/toolkit/object";
import type { OptionPath } from "@auaust/nexus/options";

import { replaced } from "#foundation/options/constants";
import { markLayered } from "#foundation/options/utils/markLayered.ts";
import { mergeLayers } from "#foundation/options/utils/mergeLayers.ts";
import { renderOptionPath } from "#foundation/options/utils/renderOptionPath.ts";
import { traceOrigin } from "#foundation/options/utils/traceOrigin.ts";
import { validate } from "#foundation/options/utils/validate.ts";
import type { InputReader } from "#foundation/options/apis";
import type { Declaration, WarningReporter } from "#foundation/options/ports";
import type {
  InputLayer,
  SourcedValue,
  ValueOrigin,
} from "#foundation/options/types";

interface ValidatedInput {
  readonly value: unknown;
  readonly layers: readonly SourcedValue[];
}

/**
 * Validates each named input of `input` against a declaration, caching the result
 * per declaration once valid.
 */
export function createInputReader<Config>(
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
      | ((name: string, reader: Config) => Promise<readonly InputLayer[]>)
      | undefined;
    /**
     * Receives the warnings from applying default layers.
     */
    reporter: WarningReporter;
  },
): InputReader<Config> {
  async function validateInput(
    name: string,
    declaration: Declaration<unknown, unknown, never>,
    reader: Config,
  ): Promise<ValidatedInput> {
    const lower = defaults === undefined ? [] : await defaults(name, reader);

    const layers: readonly SourcedValue[] = [
      {
        value: input[name],
        origin: { layer: "input" },
      },
      ...lower.map((layer): SourcedValue => {
        return {
          value: getOwn(layer.values, name),
          origin: { layer: "default", name: layer.name },
        };
      }),
    ];

    const { merge = replaced, schema } = declaration;

    function locate(path: readonly string[]): string | undefined {
      const origin = traceOrigin(merge, layers, path);

      return origin.layer === "default" ? origin.name : undefined;
    }

    const validated = validate(
      schema,
      mergeLayers(
        merge,
        layers.map(({ value }) => value),
        name,
        reporter,
      ),
      source === undefined ? `${name} config` : `${name} config in ${source}`,
      locate,
    );

    return { value: markLayered(merge, validated, input[name]), layers };
  }

  const validations = memoize((name: string) => {
    return cacheAsync(
      (declaration: Declaration<unknown, unknown, never>, reader: Config) => {
        return validateInput(name, declaration, reader);
      },
    );
  });

  async function read(
    name: string,
    declaration: Declaration<unknown, unknown, never>,
    reader: Config,
  ): Promise<unknown> {
    const { value } = await validations(name)(declaration, reader);

    return value;
  }

  async function origin(
    name: string,
    path: OptionPath,
    declaration: Declaration<unknown, unknown, never>,
    reader: Config,
    item?: string,
  ): Promise<ValueOrigin> {
    const [under, ...rest] = path;

    if (under !== name) {
      throw new Error(
        `Option path "${renderOptionPath(path)}" is not under input "${name}"`,
      );
    }

    const { layers } = await validations(name)(declaration, reader);

    return traceOrigin(declaration.merge ?? replaced, layers, rest, item);
  }

  return { read, origin };
}
