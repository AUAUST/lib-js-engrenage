import type { SourceReader } from "#nexus/cli/apis";
import type { CommandDeclaration } from "#nexus/cli/types/CommandDeclaration.ts";
import type { CommandEntry } from "#nexus/cli/types/CommandEntry.ts";
import type { CommandMount } from "#nexus/cli/types/CommandMount.ts";
import type { CommandSource } from "#nexus/cli/types/CommandSource.ts";
import type { ComposedProgram } from "#nexus/cli/types/ComposedProgram.ts";
import type { ProgramDeclaration } from "#nexus/cli/types/ProgramDeclaration.ts";

/**
 * What a run has read of its commands, which each of its invocations, their
 * suggestions and help share.
 */
export interface CommandMemory {
  readonly reader: SourceReader;
  readonly composed: Map<ProgramDeclaration, Promise<ComposedProgram>>;
  readonly checked: Map<CommandMount, Promise<string | undefined>>;
  readonly mounted: Map<CommandMount, Promise<CommandDeclaration>>;
  /**
   * The answer of each source finding a command by name.
   */
  readonly found: Map<
    CommandSource,
    Map<string, Promise<CommandEntry | undefined>>
  >;
}
