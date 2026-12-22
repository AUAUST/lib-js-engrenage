import { freeze } from "@auaust/toolkit/object";

import { createCommandLookup } from "#nexus/cli/factories/createCommandLookup.ts";
import { createRunOptions } from "#nexus/cli/operations/createRunOptions.ts";
import { createSeparatorOption } from "#nexus/cli/operations/createSeparatorOption.ts";
import { loadChoices } from "#nexus/cli/operations/loadChoices.ts";
import { loadDeclarations } from "#nexus/cli/operations/loadDeclarations.ts";
import { rejectCommand } from "#nexus/cli/operations/rejectCommand.ts";
import type { ProgramInspector } from "#nexus/cli/apis";
import type { CommandMemory, ComposedProgram } from "#nexus/cli/types";

/**
 * Creates the inspector of `program`, run with `values` given to its extensions'
 * options, reading through `memory`.
 *
 * @confined
 */
export function createProgramInspector(
  { root, options }: ComposedProgram,
  {
    memory,
    scenarios,
    values,
  }: {
    memory: CommandMemory;
    scenarios: readonly string[];
    values: Readonly<Record<string, unknown>>;
  },
): ProgramInspector {
  const { reader } = memory;
  const lookup = createCommandLookup(memory);

  return freeze({
    ...lookup,
    root,
    options: freeze([...createRunOptions(scenarios), ...options.keys()]),
    separator: createSeparatorOption(),
    values,
    /** @effectful */
    reject(declaration, name, location) {
      return rejectCommand(lookup, declaration, name, location);
    },
    /** @effectful */
    loadDeclarations(declaration, path) {
      return loadDeclarations(reader, declaration, path);
    },
    /** @effectful */
    loadChoices(declared, path) {
      return loadChoices(reader, declared, path);
    },
    load(lazy, path) {
      return reader.load(lazy, path);
    },
  } satisfies ProgramInspector);
}
