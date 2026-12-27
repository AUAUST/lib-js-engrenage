import {
  freeze,
  fromEntries,
  getOwn,
  hasOwn,
  keys,
} from "@auaust/toolkit/object";

import type { LanguageRegistry, MemberFields } from "#batiment/languages/apis";
import type { FieldEntry, FieldOwner } from "#batiment/languages/ports";
import type { FindingReporter, OptionPlacement } from "#foundation/options";

/**
 * Loads the fields among `contributions` that `member` takes, sending their
 * findings to `report` unless their placement does.
 *
 * @throws {Error} When a field takes the name of an option in `declared`, those
 * batiment itself declares on the member.
 */
export async function loadMemberFields({
  member,
  contributions,
  declared,
  report,
}: {
  member: FieldEntry["member"];
  contributions: LanguageRegistry["fields"];
  declared: Readonly<Record<string, unknown>>;
  report: FindingReporter;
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
    placement: OptionPlacement,
    set: boolean,
  ): Readonly<Record<string, unknown>> {
    const names = keys(declarations).filter((name) => {
      return (getOwn(source, name) !== undefined) === set;
    });

    return freeze(
      fromEntries(
        names.map((name) => {
          const value = declarations[name]?.resolve(getOwn(source, name), {
            report,
            ...placement,
            context: undefined,
            path: [...placement.path, name],
          });

          return [name, value] as const;
        }),
      ),
    );
  }

  return freeze({
    declarations,
    resolveSet(source: object, placement: OptionPlacement) {
      return resolveFields(source, placement, true);
    },
    resolveUnset(source: object, placement: OptionPlacement) {
      return resolveFields(source, placement, false);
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
