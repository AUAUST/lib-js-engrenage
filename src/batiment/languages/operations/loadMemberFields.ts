import {
  freeze,
  fromEntries,
  getOwn,
  hasOwn,
  keys,
} from "@auaust/toolkit/object";

import type { LanguageRegistry, MemberFields } from "#batiment/languages/apis";
import type { FieldEntry, FieldOwner } from "#batiment/languages/ports";
import type { WarningContext } from "#foundation/options";

/**
 * Loads the fields among `contributions` that `member` takes, which resolve
 * with `context`.
 *
 * @throws {Error} When a field takes the name of an option in `declared`, those
 * batiment itself declares on the member.
 */
export async function loadMemberFields({
  member,
  contributions,
  declared,
  context,
}: {
  member: FieldEntry["member"];
  contributions: LanguageRegistry["fields"];
  declared: Readonly<Record<string, unknown>>;
  context: WarningContext;
}): Promise<MemberFields> {
  const contributed = contributions.filter(({ entry }) => {
    return entry.member === member;
  });

  for (const { entry, extension } of contributed) {
    if (hasOwn(declared, entry.name)) {
      throw new Error(
        `${extension.name} contributes the ${member} field "${entry.name}", which batiment declares`,
      );
    }
  }

  const loaded = await Promise.all(
    contributed.map(async ({ entry }) => {
      const [declaration, complete, print] = await Promise.all([
        entry.load(),
        entry.complete?.(),
        entry.print?.(),
      ]);

      return {
        name: entry.name,
        declaration,
        complete,
        print,
      };
    }),
  );

  const declarations: MemberFields["declarations"] = fromEntries(
    loaded.map(({ name, declaration }) => [name, declaration] as const),
  );

  function resolveFields(
    source: object,
    path: string,
    set: boolean,
  ): Readonly<Record<string, unknown>> {
    const names = keys(declarations).filter((name) => {
      return (getOwn(source, name) !== undefined) === set;
    });

    return freeze(
      fromEntries(
        names.map((name) => {
          const value = declarations[name]?.resolve(
            getOwn(source, name),
            context,
            `${path}.${name}`,
          );

          return [name, value] as const;
        }),
      ),
    );
  }

  return freeze({
    declarations,
    resolveSet(source: object, path: string) {
      return resolveFields(source, path, true);
    },
    resolveUnset(source: object, path: string) {
      return resolveFields(source, path, false);
    },
    complete(values: object, owner: FieldOwner) {
      return freeze(
        fromEntries(
          loaded.map(({ name, complete }) => {
            const value = getOwn(values, name);

            return [
              name,
              complete === undefined ? value : complete(value as never, owner),
            ] as const;
          }),
        ),
      );
    },
    print(source: object) {
      return loaded.flatMap(({ name, print }) => {
        return print?.(getOwn(source, name) as never) ?? [];
      });
    },
  });
}
