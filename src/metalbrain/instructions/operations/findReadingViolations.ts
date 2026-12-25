import { readFile } from "node:fs/promises";
import { basename, posix } from "node:path";

import { partition } from "@auaust/toolkit/array";
import { keys } from "@auaust/toolkit/object";

import {
  instructionDirectories,
  mainSharedDirectory,
  rulesDirectory,
  sharedFilesKind,
} from "#metalbrain/instructions/constants";
import { getSharedFiles } from "#metalbrain/instructions/operations/getSharedFiles.ts";
import { listTextFiles } from "#metalbrain/instructions/operations/listTextFiles.ts";
import { parseInstruction } from "#metalbrain/instructions/operations/parseInstruction.ts";
import { listInstructionMarkers } from "#metalbrain/instructions/utils/listInstructionMarkers.ts";
import { listMentionedFiles } from "#metalbrain/instructions/utils/listMentionedFiles.ts";
import type { FragmentSources } from "#metalbrain/facts";
import type {
  InstructionRegistry,
  RegisteredInstruction,
} from "#metalbrain/instructions/types";
import type { Directory, File } from "#types";

const extension = ".md";

interface SourceText {
  readonly body: string;
  /**
   * The skill whose supporting file the text is.
   */
  readonly skill?: string | undefined;
}

function toPath(directory: string, file: string): string {
  return `${directory}/${basename(file, extension)}`;
}

/**
 * Finds where the `readings` of the entries whose body the project holds and
 * what their source texts link disagree: a linked document or rule `readings`
 * lacks, a document nothing links, an unknown rule; and each unknown reader a
 * rule names. Conditional blocks always count.
 */
export async function findReadingViolations({
  instructions,
  fragments,
  skillDirectories,
  isOwned,
}: {
  instructions: InstructionRegistry;
  fragments: FragmentSources;
  /**
   * The runtimes' directories holding one directory per installed skill.
   */
  skillDirectories: readonly Directory[];
  /**
   * Whether the project holds a source file itself.
   */
  isOwned(source: File): Promise<boolean>;
}): Promise<readonly string[]> {
  const documents = new Map<string, SourceText>();

  const registered = new Set<string>();

  const reading = new Set<string>();

  for (const { name, body } of await getSharedFiles(fragments)) {
    documents.set(toPath(sharedFilesKind, name), { body });
  }

  for (const { entry, origin } of instructions) {
    const path = `${instructionDirectories[entry.kind]}/${entry.name}`;

    registered.add(path);

    if (entry.kind !== "agent" || entry.body === undefined) {
      reading.add(path);
    }

    if (entry.kind !== "skill") {
      continue;
    }

    for (const { file } of await listTextFiles(
      origin,
      instructionDirectories.skill,
      {
        within: entry.name,
      },
    )) {
      documents.set(toPath(path, file), {
        body: await readFile(file, "utf-8"),
        skill: entry.name,
      });
    }
  }

  function findNamed(file: File): string | undefined {
    const directory = posix.dirname(file);

    const candidates: string[] = [];

    if (directory === rulesDirectory) {
      candidates.push(toPath(instructionDirectories.rule, file));
    } else if (directory === mainSharedDirectory) {
      candidates.push(toPath(sharedFilesKind, file));
    } else if (skillDirectories.includes(posix.dirname(directory))) {
      candidates.push(
        toPath(`${instructionDirectories.skill}/${basename(directory)}`, file),
        toPath(sharedFilesKind, file),
      );
    }

    return candidates.find((path) => {
      return registered.has(path) || documents.has(path);
    });
  }

  function collectLinks(text: SourceText, linked: Set<string>) {
    const { body, skill } = text;

    const named = listMentionedFiles(body).flatMap((file) => {
      return findNamed(file) ?? [];
    });

    for (const { directive, args } of listInstructionMarkers(body)) {
      const [file = ""] = args;

      const shared = toPath(sharedFilesKind, file);

      if (directive === "shared-file") {
        named.push(shared);
      } else if (directive === "skill-file" && skill !== undefined) {
        named.push(toPath(`${instructionDirectories.skill}/${skill}`, file));
      } else if (directive === "shared-body") {
        const inlined = documents.get(shared);

        if (inlined !== undefined) {
          collectLinks({ ...inlined, skill }, linked);
        }
      }
    }

    for (const path of named) {
      if (linked.has(path)) {
        continue;
      }

      linked.add(path);

      const document = documents.get(path);

      if (document !== undefined) {
        collectLinks(document, linked);
      }
    }
  }

  async function check({
    entry,
    source,
    reference,
    active,
    readings: valued,
  }: RegisteredInstruction): Promise<readonly string[]> {
    if (
      !active ||
      (entry.kind === "agent" && entry.body !== undefined) ||
      !(await isOwned(source))
    ) {
      return [];
    }

    const { body } = parseInstruction(await readFile(source, "utf-8"), source);

    const linked = new Set<string>();

    collectLinks(
      { body, skill: entry.kind === "skill" ? entry.name : undefined },
      linked,
    );

    const readings = keys(valued);

    function describe(paths: readonly string[], problem: string) {
      return paths.map((path) => `${reference}: ${path}: ${problem}`);
    }

    const [unknown, unlinked] = partition(
      readings.filter((path) => !linked.has(path)),
      (path) => path.startsWith(`${instructionDirectories.rule}/`),
    );

    const readers = entry.kind === "rule" ? keys(entry.readers ?? {}) : [];

    return [
      ...describe(
        readers.filter((path) => !reading.has(path)),
        "a reader named by its entry's readers, which no entry with readings of its own registers",
      ),
      ...describe(
        [...linked].filter((path) => !readings.includes(path)),
        "linked by the text, missing from its entry's readings",
      ),
      ...describe(
        unknown.filter((path) => !registered.has(path)),
        "a rule named by its entry's readings, which none registers",
      ),
      ...describe(
        unlinked,
        "named by its entry's readings, linked nowhere in the text",
      ),
    ];
  }

  const violations = await Promise.all(instructions.map(check));

  return violations.flat();
}
