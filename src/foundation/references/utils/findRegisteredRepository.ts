import { assemble, find, join, map } from "@auaust/toolkit/array";
import { toLowerCase } from "@auaust/toolkit/string";

import { parseRepository } from "#foundation/references/utils/parseRepository.ts";
import type { RegisteredRepository } from "#foundation/references/types";

function findShortName(
  repository: string,
  registry: ReadonlyMap<string, string>,
): string | undefined {
  const name = toLowerCase(repository);

  return find([...registry], ([, registered]) => {
    return toLowerCase(registered) === name;
  })?.[0];
}

/**
 * The repository of `registry` that `reference`, its short or full name, names.
 *
 * @throws {Error} When `registry` lacks it, ending with `hint` when given.
 */
export function findRegisteredRepository(
  registry: ReadonlyMap<string, string>,
  reference: string,
  hint?: string,
): RegisteredRepository {
  const full = parseRepository(reference);

  const short = full === undefined ? reference : findShortName(full, registry);

  const repository = short === undefined ? undefined : registry.get(short);

  if (short === undefined || repository === undefined) {
    const registered = map([...registry], ([name, value]) => {
      return `${name} (${value})`;
    });

    throw new Error(
      join(
        assemble(
          [
            `Unknown repository \`${reference}\``,
            `registered: ${join(registered, ", ") || "none"}`,
          ],
          hint !== undefined && [hint],
        ),
        "; ",
      ),
    );
  }

  return { short, repository };
}
