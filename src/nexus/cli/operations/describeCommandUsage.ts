import { describeArgumentUsage } from "#nexus/cli/operations/describeArgumentUsage.ts";
import type { CommandDeclaration } from "#nexus/cli/types/CommandDeclaration.ts";

/**
 * Describes what a command takes after its name as usage text, such as
 * `<count> [options]`.
 *
 * @pure
 */
export function describeCommandUsage(declaration: CommandDeclaration): string {
  if (declaration.kind === "forwarding") {
    return "[arguments...]";
  }

  const parts = [
    ...(declaration.subcommands.length === 0
      ? []
      : [declaration.action === undefined ? "<command>" : "[command]"]),
    ...declaration.arguments.map(describeArgumentUsage),
    ...(declaration.options.length > 0 ? ["[options]"] : []),
  ];

  return parts.join(" ");
}
