import { object, string } from "valibot";
import type { StandardSchemaV1 } from "@standard-schema/spec";

import type { DependencyFileEntry } from "#project/generators/ports";

/**
 * Shape of each entry contributed to the `generators.dependencies` slot.
 */
export const dependencyFileEntry: StandardSchemaV1<
  unknown,
  DependencyFileEntry
> = object({ name: string() });
