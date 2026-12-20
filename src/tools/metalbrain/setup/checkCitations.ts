import { realpath } from "node:fs/promises";

import { cache } from "@auaust/toolkit/function";

import { isWithin } from "#foundation/filesystem";
import { listNamedSections, type NamedSection } from "#foundation/markdown";
import {
  findBrokenCitations,
  listReferenceBlocks,
  maskUncitingText,
  resolveAgentReference,
} from "#metalbrain/instructions";
import { throwViolations } from "#metalbrain/records";
import { hasPreferredAgents } from "#metalbrain/runtimes";
import { listLocationGlobs, type LoadedConfig } from "#project/config";
import { getAgentRuntimes } from "#tools/metalbrain/operations/getAgentRuntimes.ts";
import type { File } from "#types";

const dependencies = /[\\/]node_modules[\\/]/u;

/**
 * Checks the citations of the instructions the project wrote: its text outside
 * the `@reference` blocks, and the blocks of the fragments it holds itself.
 *
 * @throws {Error} A citation names a file, skill, rule or section that
 * does not exist.
 */
export async function checkCitations(config: LoadedConfig): Promise<void> {
  const { filesystem, path: resolve } = config.context;

  const agents = await config.resolve("agents");

  if (!hasPreferredAgents(agents)) {
    return;
  }

  const [root, resources, contributed] = await Promise.all([
    realpath(config.context.root),
    config.resolve("resources"),
    getAgentRuntimes(config),
  ]);

  const runtimes = contributed.filter(({ name }) => {
    return agents.preferred?.some((agent) => agent === name);
  });

  const located = resources.get("agents.generatedRules");

  const generated = new Set(
    located === undefined
      ? []
      : await filesystem.glob(listLocationGlobs(located.location)),
  );

  const instructions = new Map<
    File,
    { content: string; blocks: ReturnType<typeof listReferenceBlocks> }
  >();

  for (const file of await filesystem.glob(agents.instructionFiles)) {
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

  async function isOwned(reference: string, file: File): Promise<boolean> {
    try {
      const source = await realpath(
        await resolveAgentReference(
          { resolve, agents },
          reference,
          resolve(file),
        ),
      );

      return isWithin(root, source) && !dependencies.test(source);
    } catch {
      return false;
    }
  }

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

      if (isCopy || !(await isOwned(reference, file))) {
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

  throwViolations(
    "Agent instructions cite targets that do not exist; name the target, or put text citing none in a code span:",
    violations,
  );
}
