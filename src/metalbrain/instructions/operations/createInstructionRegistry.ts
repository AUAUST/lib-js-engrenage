import { basename } from "node:path";

import { values } from "@auaust/toolkit/object";

import { listDataFiles } from "#foundation/data";
import { resolveMetalbrainRoot, type MetalbrainFacts } from "#metalbrain/facts";
import { builtInInstructions } from "#metalbrain/instructions/builtins";
import {
  instructionDirectories,
  metalbrain,
} from "#metalbrain/instructions/constants";
import type { InstructionEntry } from "#metalbrain/instructions/ports";
import type {
  ContributedInstruction,
  InstructionRegistry,
} from "#metalbrain/instructions/types";
import type { File } from "#types";

interface ShippedFile {
  readonly origin: string;
  readonly file: File;
  readonly specifier: string;
}

function locate(origin: URL, body: string): string {
  return `${origin.href} ${body}`;
}

function getBody(entry: InstructionEntry): string {
  const own = `${instructionDirectories[entry.kind]}/${entry.name}`;

  return entry.kind === "agent" ? (entry.body ?? own) : own;
}

async function listShipped(origins: readonly URL[]) {
  const shipped = new Map<string, ShippedFile>();

  const unique = [...new Map(origins.map((url) => [url.href, url])).values()];

  for (const origin of unique) {
    for (const directory of values(instructionDirectories)) {
      const files = await listDataFiles(
        origin,
        `./${metalbrain}/${directory}/*.md`,
      );

      for (const found of files) {
        shipped.set(
          locate(origin, `${directory}/${basename(found.file, ".md")}`),
          { ...found, origin: origin.href },
        );
      }
    }
  }

  return shipped;
}

/**
 * The instruction registry: the built-in entries, then the contributed ones, each
 * resolved to its Markdown body in the package shipping it and evaluated against
 * the facts, an agent sharing the body of an inactive skill being inactive too.
 * An inactive contribution without a body is left out.
 *
 * @throws {Error} Two entries of a kind share a name, an entry's package ships no
 * body for it, an agent sharing a body declares `readings`, or a package ships
 * a body no entry registers.
 */
export async function createInstructionRegistry({
  facts,
  contributions,
}: {
  /**
   * Values the entries' conditions are evaluated against.
   */
  facts: MetalbrainFacts;
  /**
   * Entries extensions register, each with the package shipping its body.
   */
  contributions: readonly ContributedInstruction[];
}): Promise<InstructionRegistry> {
  const root = resolveMetalbrainRoot();

  const registered: readonly {
    readonly entry: InstructionEntry;
    readonly origin: URL;
    readonly contributed: boolean;
    readonly applied: boolean;
  }[] = [
    ...builtInInstructions.map((entry) => {
      return {
        entry,
        origin: root,
        contributed: false,
        applied: true,
      };
    }),
    ...contributions.map(({ entry, origin, active = true }) => {
      return {
        entry,
        origin,
        contributed: true,
        applied: active,
      };
    }),
  ];

  const shipped = await listShipped([
    ...facts.fragments.origins,
    ...registered.map(({ origin }) => origin),
  ]);

  const checkedOrigins = new Set(
    [
      ...facts.fragments.origins,
      ...registered.flatMap(({ origin, applied }) => {
        return applied ? [origin] : [];
      }),
    ].map(({ href }) => href),
  );

  const inactiveSkills = new Set(
    registered
      .filter(({ entry, applied }) => {
        return (
          entry.kind === "skill" && !(applied && (entry.when?.(facts) ?? true))
        );
      })
      .map(({ entry, origin }) => locate(origin, getBody(entry))),
  );

  const registeredBodies = new Set<string>();

  const names = new Map<string, string>();

  const registry = registered.flatMap(
    ({ entry, origin, contributed, applied }) => {
      const { kind, name } = entry;

      const body = getBody(entry);
      const location = locate(origin, body);

      const found = shipped.get(location);

      if (!applied) {
        if (found === undefined) {
          return [];
        }

        registeredBodies.add(location);

        return {
          entry,
          source: found.file,
          reference: found.specifier,
          origin,
          active: false,
          contributed,
        };
      }

      const first = names.get(`${kind} ${name}`);

      if (first !== undefined) {
        throw new Error(
          `Agent ${kind} "${name}" is registered twice: by ${first} and ${origin.href}`,
        );
      }

      names.set(`${kind} ${name}`, origin.href);

      if (
        kind === "agent" &&
        entry.body !== undefined &&
        entry.readings !== undefined
      ) {
        throw new Error(
          `Agent "${name}" takes the readings of the entry whose body it shares and declares none`,
        );
      }

      if (found === undefined) {
        throw new Error(
          `Agent ${kind} "${name}" has no ./${metalbrain}/${body}.md export in ${origin.href}`,
        );
      }

      registeredBodies.add(location);

      return {
        entry,
        source: found.file,
        reference: found.specifier,
        origin,
        active: !inactiveSkills.has(location) && (entry.when?.(facts) ?? true),
        contributed,
      };
    },
  );

  const unregistered = [...shipped]
    .filter(([location, { origin }]) => {
      return checkedOrigins.has(origin) && !registeredBodies.has(location);
    })
    .map(([, { specifier }]) => specifier);

  if (unregistered.length > 0) {
    throw new Error(
      `No instruction entry registers ${unregistered.join(", ")}`,
    );
  }

  return registry;
}
