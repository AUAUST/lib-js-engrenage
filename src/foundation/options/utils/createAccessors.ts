import { composer, once } from "@auaust/toolkit";
import { entries } from "@auaust/toolkit/object";
import type { PropertyComposer } from "@auaust/toolkit/composer";

import type { Accessors } from "#foundation/options/types";

// @debt misplaced: a generic accessor factory in the config entry, used by createTsconfig and the package.json model; it could live in foundation
/**
 * Accessors over fields computed once, on their first read.
 */
export function createAccessors<Fields extends object>({
  resolvers,
  describeMissing,
}: {
  /**
   * Compute each field's value.
   */
  resolvers: { [Field in keyof Fields]: () => Fields[Field] };
  /**
   * The error message of a field read while nullish.
   */
  describeMissing(field: string): string;
}): Accessors<Fields> {
  const optionalGetters: PropertyComposer[] = [];
  const strictGetters: PropertyComposer[] = [];

  for (const [field, resolver] of entries<Record<string, () => unknown>>(
    resolvers,
  )) {
    const resolve = once(resolver);

    optionalGetters.push(composer.getter(field, resolve));

    strictGetters.push(
      composer.getter(field, function () {
        const value = resolve();

        if (value == null) {
          throw new Error(describeMissing(field));
        }

        return value;
      }),
    );
  }

  const optional = composer.compose({}, optionalGetters);

  // @debt double cast because compose cannot type getters built from a dynamic resolver map
  return composer.compose(
    { optional },
    strictGetters,
  ) as unknown as Accessors<Fields>;
}
