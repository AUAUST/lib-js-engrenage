import { freeze } from "@auaust/toolkit/object";

import { help } from "#nexus/program-extensions/help";
import type { ExtensionDeclaration } from "#nexus/cli";

/**
 * The extensions a run given none uses.
 */
export const defaultExtensions: readonly ExtensionDeclaration[] = freeze([
  help,
]);
