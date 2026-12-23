import type { LoadReader } from "#metalbrain/instructions/types/LoadReader.ts";
import type { ReaderFiles } from "#metalbrain/instructions/types/ReaderFiles.ts";

/**
 * The instruction files a harness loads by itself, per reader.
 */
export type HarnessFiles = ReadonlyMap<LoadReader, ReaderFiles>;
