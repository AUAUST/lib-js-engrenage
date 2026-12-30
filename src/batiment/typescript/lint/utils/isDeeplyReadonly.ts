import { isPropertyReadonlyInType } from "ts-api-utils";
import {
  SignatureKind,
  SymbolFlags,
  TypeFlags,
  type TupleTypeReference,
  type Type,
  type TypeChecker,
  type TypeReference,
  type Symbol as TypeScriptSymbol,
} from "typescript";

import { every } from "@auaust/toolkit/array";
import { addIfAbsent } from "@auaust/toolkit/setlike";

const mutableCollections = new Set([
  "Array",
  "Map",
  "Set",
  "WeakMap",
  "WeakSet",
]);

const standardSchemaMembers = ["validate", "vendor", "version"];

function isTypeOnlySchemaMember(
  property: TypeScriptSymbol,
  type: Type,
): boolean {
  if ((property.flags & SymbolFlags.Optional) === 0) {
    return false;
  }

  const name = property.getName();

  return (
    name === "~types" ||
    (name === "types" &&
      every(standardSchemaMembers, (member) => {
        return type.getProperty(member) !== undefined;
      }))
  );
}

/**
 * Whether no value of a type can be changed at runtime, passing over the members
 * by which Standard Schema and Valibot state types only.
 */
export function isDeeplyReadonly(
  type: Type,
  checker: TypeChecker,
  seen = new Set<Type>(),
): boolean {
  if (!addIfAbsent(seen, type)) {
    return true;
  }

  if (type.isUnionOrIntersection()) {
    return every(type.types, (member) => {
      return isDeeplyReadonly(member, checker, seen);
    });
  }

  if (
    (type.flags & TypeFlags.Object) === 0 ||
    checker.getSignaturesOfType(type, SignatureKind.Call).length > 0 ||
    checker.getSignaturesOfType(type, SignatureKind.Construct).length > 0
  ) {
    return true;
  }

  const name = type.getSymbol()?.getName();

  if (name !== undefined && mutableCollections.has(name)) {
    return false;
  }

  if (
    checker.isTupleType(type) &&
    !(type as TupleTypeReference).target.readonly
  ) {
    return false;
  }

  if (
    checker.isArrayType(type) ||
    checker.isTupleType(type) ||
    name === "ReadonlyMap" ||
    name === "ReadonlySet"
  ) {
    return every(checker.getTypeArguments(type as TypeReference), (element) => {
      return isDeeplyReadonly(element, checker, seen);
    });
  }

  return (
    every(checker.getPropertiesOfType(type), (property) => {
      return (
        isTypeOnlySchemaMember(property, type) ||
        (isPropertyReadonlyInType(type, property.escapedName, checker) &&
          isDeeplyReadonly(checker.getTypeOfSymbol(property), checker, seen))
      );
    }) &&
    every(checker.getIndexInfosOfType(type), (info) => {
      return info.isReadonly && isDeeplyReadonly(info.type, checker, seen);
    })
  );
}
