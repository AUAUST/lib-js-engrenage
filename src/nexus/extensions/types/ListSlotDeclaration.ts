import type { StandardSchemaV1 } from "@standard-schema/spec";

import type { EdgeDeclaration } from "#nexus/extensions/types/EdgeDeclaration.ts";
import type { PackageSource } from "#nexus/extensions/types/PackageSource.ts";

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
  /**
   * Whether a project chooses by names only a loaded entry reveals, which the
   * slot's reader passes to `chooseNames`.
   */
  readonly loadedNames?: boolean;
  /**
   * Opens the slot to listed packages, stating where each states its entries;
   * only extensions contribute without it.
   */
  readonly packages?: PackageSource;
  readonly entry?: StandardSchemaV1;
}
