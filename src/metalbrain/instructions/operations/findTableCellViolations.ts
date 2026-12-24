import { countWords, listTableCells } from "#foundation/markdown";
import { tableCellWords } from "#metalbrain/instructions/constants";
import type { Filesystem } from "#metalbrain/files";
import type { Globs } from "#types";

/**
 * The table cells of the instruction files holding more than
 * `tableCellWords` words.
 *
 * @throws {Error} A listed file cannot be read.
 */
export async function findTableCellViolations({
  filesystem,
  instructionFiles,
}: {
  filesystem: Filesystem;
  instructionFiles: Globs;
}): Promise<string[]> {
  const violations: string[] = [];

  for (const file of await filesystem.glob(instructionFiles)) {
    const content = await filesystem.read(file);

    if (content == null) {
      throw new Error(`${file}: listed by the instruction glob but unreadable`);
    }

    for (const { line, text } of listTableCells(content)) {
      const words = countWords(text);

      if (words > tableCellWords) {
        violations.push(
          `${file}:${line}: a table cell holds ${words} words, over ${tableCellWords}; shorten it or move its rows into a list`,
        );
      }
    }
  }

  return violations;
}
