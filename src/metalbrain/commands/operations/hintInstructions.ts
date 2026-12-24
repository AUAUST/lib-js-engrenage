import { listChangedLines, type ChangedLines } from "#metalbrain/git";
import {
  listInstructionHints,
  type InstructionHint,
} from "#metalbrain/instructions";
import type { ProjectSource } from "#metalbrain/commands/ports";
import type { File } from "#types";

async function readInstruction(
  source: ProjectSource,
  file: File,
): Promise<string> {
  const content = await source.filesystem.read(file);

  if (content == null) {
    throw new Error(`${file}: listed by the instruction glob but unreadable`);
  }

  return content;
}

/**
 * Lists the candidate mechanical defects in the prose of the instruction files
 * `agents.instructionFiles` matches, per file and line: on the lines the working
 * tree changed against the commit `base`, or on every line when `base` is absent.
 */
export async function hintInstructions(
  source: ProjectSource,
  {
    base,
  }: {
    /**
     * The commit whose unchanged lines get no hint.
     */
    base?: string;
  } = {},
): Promise<readonly InstructionHint[]> {
  const { root, filesystem } = source;

  const { instructionFiles } = await source.loadAgents();

  const files = await filesystem.glob(instructionFiles);

  const selected = base === undefined
    ? files.map((file): ChangedLines => {
        return { file };
      })
    : await listChangedLines(root, { base, files });

  const hints: InstructionHint[] = [];

  for (const { file, lines } of selected.toSorted((a, b) => {
    return a.file.localeCompare(b.file);
  })) {
    hints.push(
      ...listInstructionHints(file, await readInstruction(source, file), lines),
    );
  }

  return hints;
}
