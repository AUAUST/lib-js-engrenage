/**
 * A run's misuse of a program's commands, which nexus prints alone, without a
 * stack, setting exit code 1.
 */
export class CommandUsageError extends Error {
  constructor(message: string) {
    super(message);

    this.name = "CommandUsageError";
  }
}
