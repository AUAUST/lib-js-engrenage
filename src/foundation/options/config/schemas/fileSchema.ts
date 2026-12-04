import { string, type GenericSchema } from "valibot";

import type { File } from "#types/File.ts";

/**
 * Accepts any string as a file path, unchecked against the filesystem.
 */
export const fileSchema: GenericSchema<File> = string();
