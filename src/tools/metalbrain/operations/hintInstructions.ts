import {
  listInstructionHints,
  type InstructionHint,
} from "#metalbrain/instructions/index.ts";
import { listChangedLines, type ChangedLines } from "#tools/git/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { File } from "#types/File.ts";

async function readInstruction(
  config: LoadedConfig,
  file: File,
): Promise<string> {
  const content = await config.context.filesystem.read(file);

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
  config: LoadedConfig,
  { base }: { base?: string } = {},
): Promise<readonly InstructionHint[]> {
  const { context } = config;

  const { instructionFiles } = await config.resolve("agents");

  const files = await context.filesystem.glob(instructionFiles);

  const selected = base === undefined
    ? files.map((file): ChangedLines => {
        return { file };
      })
    : await listChangedLines(context.root, { base, files });

  const hints: InstructionHint[] = [];

  for (const { file, lines } of selected.toSorted((a, b) => {
    return a.file.localeCompare(b.file);
  })) {
    hints.push(
      ...listInstructionHints(file, await readInstruction(config, file), lines),
    );
  }

  return hints;
}
