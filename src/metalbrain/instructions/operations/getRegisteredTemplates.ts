import { readFile } from "node:fs/promises";
import { basename } from "node:path";

import { string } from "valibot";

import { listDataFiles } from "#foundation/data";
import { closedObjectSchema, validate } from "#foundation/options";
import {
  instructionDirectories,
  metalbrain,
} from "#metalbrain/instructions/constants";
import { parseInstruction } from "#metalbrain/instructions/operations/parseInstruction.ts";
import type {
  AgentEntry,
  FragmentRenderer,
  InstructionEntry,
} from "#metalbrain/instructions/ports";
import type {
  InstructionRegistry,
  RegisteredInstruction,
} from "#metalbrain/instructions/types";

const frontmatterSchema = closedObjectSchema({
  title: string(),
  description: string(),
});

type TemplateEntry = Exclude<InstructionEntry, AgentEntry>;

function isKind<Kind extends TemplateEntry["kind"]>(kind: Kind) {
  return (
    registered: RegisteredInstruction,
  ): registered is RegisteredInstruction<
    Extract<TemplateEntry, { kind: Kind }>
  > => {
    return registered.entry.kind === kind;
  };
}

/**
 * The active registry entries of a kind but agents, in registry order, each with
 * its file's title and description and its body, rendered when a renderer is
 * given. `conditional` marks an entry a host contributed or a condition gates.
 *
 * @throws {Error} A body's frontmatter holds more than its title and description.
 */
export async function getRegisteredTemplates<
  Kind extends TemplateEntry["kind"],
>(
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
