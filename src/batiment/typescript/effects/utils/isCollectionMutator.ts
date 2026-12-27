import type { Program, Type } from "typescript";

import { some } from "@auaust/toolkit/array";
import { getOwn } from "@auaust/toolkit/object";

import { collectionMutators } from "#batiment/typescript/effects/constants";

/**
 * Whether `method` changes in place a value of `type` when it is a built-in
 * collection of `program`'s default library.
 */
export function isCollectionMutator({
  program,
  type,
  method,
}: {
  program: Program;
  type: Type;
  method: string | undefined;
}): boolean {
  if (method === undefined) {
    return false;
  }

  const symbol = type.getSymbol();

  const builtIn = (
    some(symbol?.declarations, (declaration) => {
      return program.isSourceFileDefaultLibrary(declaration.getSourceFile());
    }) === true
  );

  const collection = program.getTypeChecker().isArrayType(type)
    ? "Array"
    : builtIn
      ? symbol?.getName()
      : undefined;

  return (
    collection !== undefined &&
    getOwn(collectionMutators, collection)?.has(method) === true
  );
}
