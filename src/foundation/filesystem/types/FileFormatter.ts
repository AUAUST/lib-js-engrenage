import type { File } from "#types/File.ts";

/**
 * Formats a file's content, given the file's absolute path; `undefined` leaves
 * the content as it is.
 */
export type FileFormatter = (
  file: File,
  content: string,
) => Promise<string | undefined>;
