import type { Type } from "typescript";

/**
 * Whether a value of `type` can be called or constructed.
 */
export function isCallableType(type: Type): boolean {
  return (
    type.getCallSignatures().length > 0 ||
    type.getConstructSignatures().length > 0
  );
}
