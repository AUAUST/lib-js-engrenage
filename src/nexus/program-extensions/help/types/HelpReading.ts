import type { CommandPath, ProgramInspector } from "#nexus/cli";

/**
 * What the help of the command at `path` reads with: `program` is its root's
 * name, `failures` collects what fails to load.
 */
export interface HelpReading {
  readonly inspector: ProgramInspector;
  readonly path: CommandPath;
  readonly program: string;
  readonly failures: unknown[];
}
