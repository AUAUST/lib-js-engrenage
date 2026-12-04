import type { ForwardingCommandDeclaration } from "#nexus/cli/types/ForwardingCommandDeclaration.ts";
import type { ParsingCommandDeclaration } from "#nexus/cli/types/ParsingCommandDeclaration.ts";

/**
 * A command or group nexus routes to, parsing its arguments or forwarding
 * them raw.
 */
export type CommandDeclaration =
  | ParsingCommandDeclaration
  | ForwardingCommandDeclaration;
