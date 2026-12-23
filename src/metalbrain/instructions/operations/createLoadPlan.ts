import { cache } from "@auaust/toolkit/function";
import { entries as listEntries } from "@auaust/toolkit/object";

import { instructionDirectories } from "#metalbrain/instructions/constants";
import { parseInstruction } from "#metalbrain/instructions/operations/parseInstruction.ts";
import { listMentionedFiles } from "#metalbrain/instructions/utils/listMentionedFiles.ts";
import { listTextSections } from "#metalbrain/instructions/utils/listTextSections.ts";
import { readInstructionPath } from "#metalbrain/instructions/utils/readInstructionPath.ts";
import { splitInstructionTexts } from "#metalbrain/instructions/utils/splitInstructionTexts.ts";
import type { Filesystem } from "#metalbrain/files";
import type {
  HarnessFiles,
  InstructionOrigin,
  InstructionReadings,
  InstructionRegistry,
  Load,
  LoadActivation,
  LoadPlan,
  LoadReader,
  ReadNeed,
} from "#metalbrain/instructions/types";
import type { File } from "#types";

type Need = Load["need"];

interface Holder {
  readonly reference: string | undefined;
  readonly readings: InstructionReadings;
  readonly need: Need;
}

const undeclared: Holder = {
  reference: undefined,
  readings: {},
  need: "always",
};

function toNeed(
  read: ReadNeed,
  holder: Holder,
  reader: LoadReader,
): Need | undefined {
  if (read === "sessions" && reader !== "session") {
    return;
  }

  return read === "condition" ? "condition" : holder.need;
}

/**
 * What each reader of a harness loads: the files the harness loads by itself,
 * then the documents and rules their texts name and their entries' `readings`
 * and the rules' `readers` value, read from the installed files.
 */
export async function createLoadPlan({
  filesystem,
  instructions,
  instructionFiles,
  harness,
  generated,
  locate,
}: {
  filesystem: Filesystem;
  instructions: InstructionRegistry;
  /**
   * The project's instruction files, the only ones a text loads by naming them.
   */
  instructionFiles: readonly File[];
  /**
   * What the harness loads by itself.
   */
  harness: HarnessFiles;
  /**
   * The rule files a generator wrote, each with the package of its generator,
   * none for the project's own.
   */
  generated: ReadonlyMap<File, string | undefined>;
  /**
   * Where the text of a file's block naming a reference comes from.
   */
  locate(reference: string, file: File): Promise<InstructionOrigin>;
}): Promise<LoadPlan> {
  const linkable = new Set(instructionFiles);

  const entries = new Map<string, InstructionReadings>();

  for (const { entry, reference, readings } of instructions) {
    if (entry.kind !== "agent" || entry.body === undefined) {
      entries.set(reference, readings);
    }
  }

  const readTexts = cache(async (file: File) => {
    const content = (await filesystem.read(file)) ?? "";

    const { body } = parseInstruction(content, file);

    return Promise.all(
      splitInstructionTexts(body).map(async ({ reference, text }) => {
        const origin = reference === undefined
          ? { source: file, contributor: generated.get(file) }
          : await locate(reference, file);

        return {
          ...origin,
          reference,
          generated: generated.has(file),
          links: listMentionedFiles(text).filter((link) => {
            return link !== file && linkable.has(link);
          }),
          sections: listTextSections(text),
        };
      }),
    );
  });

  async function listPaths(file: File): Promise<readonly string[]> {
    const texts = await readTexts(file);

    return texts.flatMap(({ reference }) => {
      return reference === undefined
        ? []
        : (readInstructionPath(reference) ?? []);
    });
  }

  const loads = new Map<string, Load>();

  async function loadFiles(
    reader: LoadReader,
    activation: LoadActivation,
    files: readonly File[],
    rules: ReadonlyMap<string, readonly File[]>,
  ) {
    const followed = new Set<string>();

    async function follow(file: File, need: Need, carrier: Holder) {
      const visit = JSON.stringify([
        file,
        need,
        carrier.need,
        carrier.reference,
      ]);

      if (followed.has(visit)) {
        return;
      }

      followed.add(visit);

      for (const text of await readTexts(file)) {
        const { reference, source, contributor } = text;

        const own = reference === undefined
          ? undefined
          : entries.get(reference);

        const holder = own === undefined
          ? carrier
          : {
              reference,
              readings: own,
              need,
            };

        for (const { section, words } of text.sections) {
          const key = JSON.stringify([reader, activation, source, section]);

          if (loads.get(key)?.need !== "always") {
            loads.set(key, {
              reader,
              activation,
              need,
              source,
              section,
              contributor,
              generated: text.generated,
              words,
            });
          }
        }

        for (const link of text.links) {
          const paths = await listPaths(link);

          const [read = "condition"] = paths.flatMap((path) => {
            return holder.readings[path] ?? [];
          });

          const linked = toNeed(read, holder, reader);

          if (linked !== undefined) {
            await follow(link, linked, holder);
          }
        }

        if (own === undefined) {
          continue;
        }

        for (const [path, read] of listEntries(own)) {
          const standing = toNeed(read, holder, reader);

          if (read === "condition" || standing === undefined) {
            continue;
          }

          for (const rule of rules.get(path) ?? []) {
            await follow(rule, standing, holder);
          }
        }
      }
    }

    for (const file of files) {
      await follow(file, "always", undeclared);
    }
  }

  for (const [reader, { start, paths, skills }] of harness) {
    const rules = new Map<string, File[]>();

    for (const { file } of paths) {
      for (const path of await listPaths(file)) {
        if (path.startsWith(`${instructionDirectories.rule}/`)) {
          rules.set(path, [...(rules.get(path) ?? []), file]);
        }
      }
    }

    await loadFiles(reader, { kind: "start" }, start, rules);

    for (const { file, globs } of paths) {
      await loadFiles(reader, { kind: "paths", globs }, [file], rules);
    }

    for (const { name, file } of skills) {
      await loadFiles(reader, { kind: "skill", name }, [file], rules);
    }
  }

  return [...loads.values()];
}
