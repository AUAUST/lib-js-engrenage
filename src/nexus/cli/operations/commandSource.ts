import { freeze } from "@auaust/toolkit/object";

import type { CommandEntry } from "#nexus/cli/types/CommandEntry.ts";
import type { CommandSource } from "#nexus/cli/types/CommandSource.ts";

/**
 * Declares commands for a command loader to provide together.
 *
 * @pure
 */
export function commandSource({
  commands,
  shadowable = false,
}: {
  /**
   * The commands and mounts provided.
   */
  commands: readonly CommandEntry[];
  /**
   * Whether its names that an earlier subcommand or loader of the group provides
   * yield, instead of failing as a configuration error.
   */
  shadowable?: boolean;
}): CommandSource {
  return freeze({
    kind: "source",
    commands: freeze([...commands]),
    shadowable,
  });
}
