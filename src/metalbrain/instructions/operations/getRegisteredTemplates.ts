import { readFile } from "node:fs/promises";
import { basename } from "node:path";

import { strictObject, string } from "valibot";

import { listDataFiles } from "#foundation/data/index.ts";
import { validate } from "#foundation/options/index.ts";
import {
  instructionDirectories,
  metalbrain,
} from "#metalbrain/instructions/constants.ts";
import { parseInstruction } from "#metalbrain/instructions/operations/parseInstruction.ts";
import type { InstructionEntry } from "#metalbrain/instructions/ports/InstructionEntry.ts";
import type { FragmentRenderer } from "#metalbrain/instructions/types/FragmentRenderer.ts";
import type { InstructionKind } from "#metalbrain/instructions/types/InstructionKind.ts";
import type { InstructionRegistry } from "#metalbrain/instructions/types/InstructionRegistry.ts";
import type { RegisteredInstruction } from "#metalbrain/instructions/types/RegisteredInstruction.ts";

const frontmatterSchema = strictObject({
  title: string(),
  description: string(),
});

function isKind<Kind extends InstructionKind>(kind: Kind) {
  return (
    registered: RegisteredInstruction,
  ): registered is RegisteredInstruction<
    Extract<InstructionEntry, { kind: Kind }>
  > => {
    return registered.entry.kind === kind;
  };
}

/**
 * The active registry entries of a kind, in registry order, each with its
 * file's title and description and its body, rendered when a renderer is given.
 * `conditional` marks an entry a host contributed or a condition gates.
 *
 * @throws {Error} A body's frontmatter holds more than its title and description.
 */
export async function getRegisteredTemplates<Kind extends InstructionKind>(
  kind: Kind,
  {
    instructions,
    renderer,
    supporting = false,
  }: {
    instructions: InstructionRegistry;
    renderer?: FragmentRenderer | undefined;
    /**
     * Also lists, for each entry, the files its package ships in the directory
     * named after it beside its body, rendered alike.
     */
    supporting?: boolean;
  },
) {
  const registered = instructions.filter(isKind(kind)).filter(({ active }) => {
    return active;
  });

  const subpath = `./${metalbrain}/${instructionDirectories[kind]}/*.md` as const;

  async function render(content: string, source: string) {
    return renderer === undefined
      ? content
      : await renderer.render(content, source);
  }

  return Promise.all(
    registered.map(
      async ({ entry, source, reference, origin, contributed }) => {
        const instruction = parseInstruction(
          await readFile(source, "utf-8"),
          source,
        );

        const { title, description } = validate(
          frontmatterSchema,
          instruction.metadata,
          `${source} frontmatter`,
        );

        const supportingFiles = supporting
          ? await listDataFiles(origin, subpath, { within: entry.name })
          : [];

        return {
          ...entry,
          default: entry.default ?? false,
          title,
          description,
          source,
          reference,
          conditional: contributed || entry.when !== undefined,
          body: await render(instruction.body, source),
          supporting: await Promise.all(
            supportingFiles.map(async ({ file, specifier }) => {
              return {
                name: basename(file),
                source: file,
                reference: specifier,
                body: await render(await readFile(file, "utf-8"), file),
              };
            }),
          ),
        };
      },
    ),
  );
}
