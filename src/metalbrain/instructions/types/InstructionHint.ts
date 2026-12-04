import type { HintPattern } from "#metalbrain/instructions/types/HintPattern.ts";
import type { File } from "#types/File.ts";

/**
 * A candidate mechanical defect in an instruction file's prose: the text matching
 * `pattern` on `line`, for a writer to weigh.
 */
export interface InstructionHint {
  readonly file: File;
  readonly line: number;
  readonly pattern: HintPattern;
  readonly text: string;
}
