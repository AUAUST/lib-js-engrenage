import { freeze } from "@auaust/toolkit/object";

import { chain } from "#nexus/program-extensions/chain";
import { help } from "#nexus/program-extensions/help";
import { output } from "#nexus/program-extensions/output";
import { timings } from "#nexus/program-extensions/timings";
import { verbosity } from "#nexus/program-extensions/verbosity";
import type { ExtensionDeclaration } from "#nexus/cli";

/**
 * The extensions a run given none uses, in the order help lists their options.
 */
export const defaultExtensions: readonly ExtensionDeclaration[] = freeze([
  verbosity,
  output,
  timings,
  help,
  chain,
]);
