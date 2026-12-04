import { resolve } from "node:path";

import {
  invocationDirectoryVariable,
  scriptDirectoryVariable,
} from "#tools/pnpm/constants.ts";
import type { Directory } from "#types/Directory.ts";

/**
 * The directory the user invoked the program from: pnpm's own when the program
 * runs as a package script, which pnpm starts in the package's directory;
 * otherwise `cwd`.
 */
export function resolveInvocationDirectory(
  environment: NodeJS.ProcessEnv,
  cwd: Directory,
): Directory {
  const invoked = environment[invocationDirectoryVariable];
  const script = environment[scriptDirectoryVariable];

  return invoked !== undefined &&
    script !== undefined &&
    resolve(script) === resolve(cwd)
    ? resolve(invoked)
    : cwd;
}
