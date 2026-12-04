import { string, type GenericSchema } from "valibot";

import type { Directory } from "#types";

/**
 * Accepts any string as a directory path, unchecked against the filesystem.
 */
export const directorySchema: GenericSchema<Directory> = string();
