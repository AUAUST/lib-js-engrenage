import {
  createSkillFileFiller,
  createWordCapsFiller,
  getSharedFiles,
  renderFragment,
  type FragmentConditions,
  type FragmentRenderer,
  type InstructionRegistry,
  type SkillRendering,
} from "#metalbrain/instructions";
import { getSkillDefinitions } from "#metalbrain/runtimes/operations/getSkillDefinitions.ts";
import { renderAgentLimits } from "#metalbrain/runtimes/utils/renderAgentLimits.ts";
import type { BlockFillers } from "#foundation/blocks";
import type { MetalbrainFacts } from "#metalbrain/facts";
import type { Filesystem } from "#metalbrain/files";
import type { File } from "#types";

function createAgentLimitsFiller(
  instructions: InstructionRegistry,
): BlockFillers[string] {
  let definitions: ReturnType<typeof getSkillDefinitions> | undefined;

  return async (...names) => {
    definitions ??= getSkillDefinitions({ instructions });

    const all = await definitions;

    return renderAgentLimits(
      names.length === 0
        ? all
        : names.flatMap((name) => {
            return all.filter(({ agent }) => agent?.name === name);
          }),
    );
  };
}

/**
 * Creates the instruction fragment renderer, filtering `@extension` and `@file`
 * blocks and adding `@word-caps`, `@agent-limits`, `@skill-file`, `@shared-file`
 * and `@shared-body` fillers; `@shared-body` inlines a shared file's body,
 * rendered in its includer's context.
 */
export function createFragmentRenderer({
  facts,
  instructions,
  fillers: contributed,
  filesystem,
}: {
  facts: MetalbrainFacts;
  instructions: InstructionRegistry;
  fillers: BlockFillers;
  filesystem: Filesystem;
}): FragmentRenderer {
  const fillers: BlockFillers = {
    ...contributed,
    "word-caps": createWordCapsFiller(facts.wordCaps),
    "agent-limits": createAgentLimitsFiller(instructions),
  };

  const conditions: FragmentConditions = {
    extensions: facts.fragments.extensions,
    exists: (file) => filesystem.exists(file),
  };

  let shared: ReturnType<typeof getSharedFiles> | undefined;

  function createSharedBodyFiller(
    inlined: readonly string[],
    skill: SkillRendering | undefined,
  ): BlockFillers[string] {
    return async (...args) => {
      shared ??= getSharedFiles(facts.fragments);

      const files = await shared;

      const [name, ...others] = args;

      const file = files.find((candidate) => candidate.name === name);

      if (name === undefined || others.length > 0 || file === undefined) {
        throw new Error(
          `Expected one shared file: ${
            files.length === 0
              ? "none"
              : files
                  .map((candidate) => {
                    return candidate.name;
                  })
                  .join(", ")
          }`,
        );
      }

      if (inlined.includes(name)) {
        throw new Error(
          `Shared file ${name} inlines itself: ${[...inlined, name].join(" > ")}`,
        );
      }

      return renderInlining(file.body, file.source, [...inlined, name], skill);
    };
  }

  async function renderInlining(
    body: string,
    source: File,
    inlined: readonly string[],
    skill: SkillRendering | undefined,
  ) {
    const shareable = {
      ...fillers,
      "shared-body": createSharedBodyFiller(inlined, skill),
    };

    return renderFragment(
      body,
      source,
      conditions,
      skill === undefined
        ? shareable
        : {
            ...shareable,
            "skill-file": createSkillFileFiller(skill, {
              kind: "supporting",
              files: skill.files,
            }),
            "shared-file": createSkillFileFiller(skill, {
              kind: "shared",
              files: skill.shared,
              onFill: skill.onSharedFile,
            }),
          },
    );
  }

  async function render(body: string, source: File, skill?: SkillRendering) {
    return renderInlining(body, source, [], skill);
  }

  return { render };
}
