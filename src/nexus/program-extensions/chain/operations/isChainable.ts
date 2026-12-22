import { chainAnnotation } from "#nexus/program-extensions/chain/operations/chainAnnotation.ts";
import type { CommandDeclaration } from "#nexus/cli";

/**
 * Whether `command` may chain, the groups above it aside.
 *
 * @confined
 */
export function isChainable(command: CommandDeclaration): boolean {
  return (
    command.kind !== "forwarding" &&
    chainAnnotation.read(command).chainable !== false
  );
}
