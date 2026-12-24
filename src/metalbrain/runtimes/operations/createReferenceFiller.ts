import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

import { isError } from "@auaust/toolkit/error";

import {
  getRegisteredTemplates,
  getSharedFiles,
  parseInstruction,
  resolveAgentReference,
  type FragmentRenderer,
  type InstructionRegistry,
} from "#metalbrain/instructions";
import type { FragmentSources } from "#metalbrain/facts";
import type { AgentRuntime } from "#metalbrain/runtimes/ports";
import type { ReferenceFill } from "#metalbrain/runtimes/types";
import type { Workspace } from "#metalbrain/workspace";
import type { Directory, File } from "#types";

interface ShippedSkill {
  readonly skill: string;
  readonly files: readonly string[];
  readonly shared: readonly string[];
}

async function indexSkills({
  fragments,
  instructions,
}: {
  fragments: FragmentSources;
  instructions: InstructionRegistry;
}): Promise<ReadonlyMap<string, ShippedSkill>> {
  const templates = await getRegisteredTemplates("skill", {
    instructions,
    supporting: true,
  });

  const sharedFiles = await getSharedFiles(fragments);

  const shared = sharedFiles.map(({ name }) => name);

  const skills = new Map<string, ShippedSkill>();

  for (const { name, reference, supporting } of templates) {
    const skill = {
      skill: name,
      files: supporting.map((supported) => supported.name),
      shared,
    };

    for (const shipped of [
      reference,
      ...supporting.map((supported) => supported.reference),
    ]) {
      skills.set(shipped, skill);
    }
  }

  return skills;
}

/**
 * Creates the filler of the `<!-- @reference <reference> -->` blocks of a
 * workspace: the rendered body of the instruction fragment the reference
 * resolves to, or why none resolves. A skill's fragments, or the snippets
 * overriding them, filled in a runtime's skills or agents directory also render
 * `@skill-file` and `@shared-file`.
 */
export function createReferenceFiller({
  workspace: { root },
  agents: { snippetsDir },
  fragments,
  instructions,
  renderer,
  runtimes,
}: {
  workspace: Workspace;
  agents: { readonly snippetsDir: Directory | undefined };
  fragments: FragmentSources;
  instructions: InstructionRegistry;
  renderer: FragmentRenderer;
  runtimes: readonly AgentRuntime[];
}) {
  let indexed: ReturnType<typeof indexSkills> | undefined;

  function findRuntimeSkills(file: File): Directory | undefined {
    return runtimes.find(({ skills, agents }) => {
      return [skills, agents].some((directory) => {
        return directory !== undefined && file.startsWith(`${directory}/`);
      });
    })?.skills;
  }

  /**
   * @throws {Error} The marker names no single reference.
   */
  async function fill(
    args: readonly string[],
    file: File,
  ): Promise<ReferenceFill> {
    const [reference, ...others] = args;

    if (reference === undefined || others.length > 0) {
      throw new Error("Expected a reference");
    }

    let source: File;

    try {
      source = await resolveAgentReference(
        {
          resolve: (...paths) => resolve(root, ...paths),
          agents: { snippetsDir },
        },
        reference,
        resolve(root, file),
      );
    } catch (error) {
      if (!isError(error)) {
        throw error;
      }

      return { unresolved: error.message };
    }

    const { body } = parseInstruction(await readFile(source, "utf-8"), source);

    const directory = findRuntimeSkills(file);

    if (directory !== undefined) {
      indexed ??= indexSkills({ fragments, instructions });
    }

    const skills = await indexed;

    const shipped = skills?.get(reference);

    return {
      body: await renderer.render(
        body,
        source,
        directory === undefined || shipped === undefined
          ? undefined
          : { directory, ...shipped },
      ),
    };
  }

  return fill;
}
