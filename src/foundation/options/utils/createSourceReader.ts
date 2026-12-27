import {
  declareObject,
  readOptions,
  type Declaration,
  type OptionSource,
  type Package,
} from "@auaust/nexus/options";
import { cacheAsync, memoize } from "@auaust/toolkit/function";

import type { FindingReporter } from "#foundation/options/types";

/**
 * Reads the option `name` of `input` with what supplies its defaults, as the
 * only entry of an object, once per declaration.
 */
export function createSourceReader<Config>(
  input: Readonly<Record<string, unknown>>,
  {
    owner,
    source,
    defaults,
    report,
  }: {
    /**
     * The tool whose options the input sets, as errors name it.
     */
    owner: Package;
    /**
     * Where the input comes from, as messages name it.
     */
    source: string;
    /**
     * What supplies defaults to an input name, highest precedence first.
     */
    defaults:
      | ((name: string, reader: Config) => Promise<readonly OptionSource[]>)
      | undefined;
    /**
     * Receives each finding that fails no reading.
     */
    report: FindingReporter;
  },
) {
  async function readSources(
    name: string,
    declaration: Declaration<unknown, unknown, never>,
    reader: Config,
  ) {
    const lower = await defaults?.(name, reader);

    return readOptions(
      declareObject({ [name]: declaration }, { optional: true, loose: true }),
      {
        owner,
        sources: [
          {
            name: source,
            kind: "statement",
            value: input,
          },
          ...(lower ?? []),
        ],
        report,
      },
    );
  }

  const cached = memoize((name: string) => {
    return cacheAsync(
      (declaration: Declaration<unknown, unknown, never>, reader: Config) => {
        return readSources(name, declaration, reader);
      },
    );
  });

  return (
    name: string,
    declaration: Declaration<unknown, unknown, never>,
    reader: Config,
  ) => cached(name)(declaration, reader);
}
