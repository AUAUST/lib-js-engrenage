import type { ReadNeed } from "#metalbrain/instructions/types/ReadNeed.ts";

/**
 * Each document or rule read beyond an instruction's body, by its path
 * under a metalbrain directory without `.md`, such as `shared/analysis` or
 * `rules/structure`, documents reached through another document included.
 */
export type InstructionReadings = Readonly<Record<string, ReadNeed>>;
