import type { StandardSchemaV1 } from "@standard-schema/spec";

import type { EdgeDeclaration } from "#nexus/extensions/types/EdgeDeclaration.ts";

export interface ListSlotDeclaration {
  readonly kind?: "data";
  readonly cardinality?: "many";
  readonly stages?: readonly string[];
  readonly edges?: boolean | EdgeDeclaration;
  /**
   * Entry field within each value of which entry names are unique; unique across
   * the slot without it.
   */
  readonly nameScope?: string;
  readonly entry?: StandardSchemaV1;
}
