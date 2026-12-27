import { isPlainObject } from "@auaust/toolkit";
import { getOwn } from "@auaust/toolkit/object";
import type { OptionPath } from "@auaust/nexus/options";

import { renderOptionPath } from "#foundation/options/utils/renderOptionPath.ts";
import type { ObjectReading } from "#foundation/options/apis";
import type { Declaration } from "#foundation/options/ports";
import type {
  DeclarationEntries,
  ObjectDeclaration,
  RecordDeclaration,
  ReferenceDeclaration,
} from "#foundation/options/types";

type AnyDeclaration = Declaration<unknown, unknown, never>;

function getMember(
  declaration:
    | AnyDeclaration
    | ObjectDeclaration<DeclarationEntries, unknown, unknown, never>
    | RecordDeclaration<AnyDeclaration, unknown, unknown, never>
    | ReferenceDeclaration<AnyDeclaration, unknown, unknown, never>,
  key: string,
): AnyDeclaration | undefined {
  if ("target" in declaration) {
    return getMember(declaration.target(), key);
  }

  if ("member" in declaration) {
    return declaration.member;
  }

  return "entries" in declaration
    ? getOwn(declaration.entries, key)
    : undefined;
}

/**
 * The reading of the option at `path`, whose sources are combined into `input`,
 * giving that of each option it holds.
 */
export function createReading(
  declaration: AnyDeclaration,
  input: unknown,
  path: OptionPath,
): ObjectReading<DeclarationEntries, unknown, unknown, never> {
  return {
    input,
    resolve(context) {
      return declaration.resolve(input, context, renderOptionPath(path));
    },
    entry(key) {
      const member = getMember(declaration, key);
      const memberPath = [...path, key];

      if (member === undefined) {
        throw new Error(
          `${renderOptionPath(memberPath)} is no declared option`,
        );
      }

      return createReading(
        member,
        isPlainObject(input) ? getOwn(input, key) : undefined,
        memberPath,
      );
    },
  };
}
