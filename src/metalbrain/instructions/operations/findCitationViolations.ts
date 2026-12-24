import { cache } from "@auaust/toolkit/function";

import { listNamedSections, type NamedSection } from "#foundation/markdown";
import { findBrokenCitations } from "#metalbrain/instructions/operations/findBrokenCitations.ts";
import { listReferenceBlocks } from "#metalbrain/instructions/utils/listReferenceBlocks.ts";
import { maskUncitingText } from "#metalbrain/instructions/utils/maskUncitingText.ts";
import type { Filesystem } from "#metalbrain/files";
import type { InstructionOrigin } from "#metalbrain/instructions/types";
import type { Directory, File, Globs } from "#types";

/**
 * The broken citations of the instructions the project wrote: its text outside
 * the `@reference` blocks, and the blocks of the fragments it holds itself.
 */
export async function findCitationViolations({
  filesystem,
  instructionFiles,
  runtimes,
  generated,
  locate,
}: {
  filesystem: Filesystem;
  instructionFiles: Globs;
  /**
   * The directories each runtime in use reads its skills and agents from.
   */
  runtimes: readonly {
    readonly skills?: Directory | undefined;
    readonly agents?: Directory | undefined;
  }[];
  /**
   * The instruction files a generator wrote, left unchecked.
   */
  generated: ReadonlySet<File>;
  /**
   * Where the text of the block naming a reference in a file comes from.
   */
  locate(reference: string, file: File): Promise<InstructionOrigin>;
}): Promise<string[]> {
  const instructions = new Map<
    File,
    { content: string; blocks: ReturnType<typeof listReferenceBlocks> }
  >();

  for (const file of await filesystem.glob(instructionFiles)) {
    if (generated.has(file)) {
      continue;
    }

    const content = (await filesystem.read(file)) ?? "";

    instructions.set(file, { content, blocks: listReferenceBlocks(content) });
  }

  const readSections = cache(
    async (file: File): Promise<readonly NamedSection[] | undefined> => {
      const content = (
        instructions.get(file)?.content ?? (await filesystem.read(file))
      );

      return content === undefined ? undefined : listNamedSections(content);
    },
  );

  function findRuntime(file: File, key: "agents" | "skills") {
    return runtimes.find(({ [key]: directory }) => {
      return directory !== undefined && file.startsWith(`${directory}/`);
    });
  }

  const skillReferences = new Set(
    [...instructions]
      .filter(([file]) => findRuntime(file, "skills") !== undefined)
      .flatMap(([, { blocks }]) => {
        return blocks.map(({ reference }) => reference);
      }),
  );

  const defaultSkills = runtimes.find(({ skills }) => {
    return skills !== undefined;
  })?.skills;

  const violations: string[] = [];

  for (const [file, { content, blocks }] of instructions) {
    const agentRuntime = findRuntime(file, "agents");

    const skipped: (typeof blocks)[number][] = [];

    for (const block of blocks) {
      const { reference } = block;

      const isCopy = (
        agentRuntime !== undefined && skillReferences.has(reference)
      );

      const { contributor } = await locate(reference, file);

      if (isCopy || contributor !== undefined) {
        skipped.push(block);
      }
    }

    const broken = await findBrokenCitations({
      file,
      text: maskUncitingText(content, skipped),
      skills: (
        (findRuntime(file, "skills") ?? agentRuntime)?.skills ?? defaultSkills
      ),
      readSections,
    });

    for (const { line, citation, problem } of broken) {
      violations.push(`${file}:${line}: "${citation}": ${problem}`);
    }
  }

  return violations;
}
