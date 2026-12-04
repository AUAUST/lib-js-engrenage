import { string, type GenericSchema } from "valibot";

import type { Glob } from "#types";

/**
 * Accepts any string as a glob, unchecked against the filesystem.
 */
export const globSchema: GenericSchema<Glob> = string();
