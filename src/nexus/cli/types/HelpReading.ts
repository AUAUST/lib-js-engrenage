import type { SourceReader } from "#nexus/cli/apis";
import type { CommandPath } from "#nexus/cli/types/CommandPath.ts";

/**
 * What the help of the command at `path` reads with: `program` is its root's
 * name, `failures` collects what fails to load.
 */
export interface HelpReading {
  readonly reader: SourceReader;
  readonly path: CommandPath;
  readonly program: string;
  readonly failures: unknown[];
}
