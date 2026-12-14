import type { JsonValue } from "#foundation/json";
import type { PackageFieldLocation } from "#project/package/types/PackageFieldLocation.ts";

/**
 * A value sync writes at its location in a `package.json`.
 */
export interface PackageField {
  readonly location: PackageFieldLocation;
  readonly value: JsonValue;
}
