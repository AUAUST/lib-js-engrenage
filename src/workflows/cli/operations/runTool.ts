import { glob } from "node:fs/promises";
import { posix, relative } from "node:path";

import { successMessage } from "#constants";
import { globCharacters } from "#foundation/filesystem/constants";
import { pathExists, resolve, toPosixPath } from "#foundation/filesystem/index";
import { resolveBinary, runNodeFile } from "#foundation/processes/index";
import { getRunContext } from "#nexus/cli/index";
import { resolveInvocationDirectory } from "#tools/pnpm/index";
import { loadValidatedConfig } from "#workflows/config/index";
import type { Directory } from "#types/Directory";
import type { KnownPackageName } from "#types/KnownPackageName";
import type { ToolAction } from "#workflows/cli/types/ToolAction";
import type { ToolRuns } from "#workflows/cli/types/ToolRuns";

const globSyntax = new RegExp(`[${RegExp.escape(globCharacters)}]`, "u");

async function matchesAny(pattern: string, cwd: Directory): Promise<boolean> {
  const matches = glob(pattern, { cwd });

  const { done } = await matches.next();

  await matches.return?.();

  return done !== true;
}

// @debt an operand is told from an option's value only by naming an existing path or matching one, since no tool declares which of its options take a value
async function rebaseOperand(
  arg: string,
  from: Directory,
  to: Directory,
): Promise<string> {
  if (arg.startsWith("-")) {
    return arg;
  }

  const path = resolve(from, arg);

  if (await pathExists(path)) {
    return toPosixPath(relative(to, path)) || ".";
  }

  if (globSyntax.test(arg) && (await matchesAny(arg, from))) {
    return posix.join(toPosixPath(relative(to, from)), arg);
  }

  return arg;
}

/**
 * `args` with each path and glob given from the directory the user invoked the
 * command from rewritten to name the same files from `cwd`, where the tool runs.
 */
async function rebaseOperands(
  args: readonly string[],
  cwd: Directory,
): Promise<string[]> {
  const invoked = resolveInvocationDirectory(process.env, process.cwd());

  if (resolve(invoked) === resolve(cwd)) {
    return [...args];
  }

  return Promise.all(
    args.map((arg) => {
      return rebaseOperand(arg, invoked, cwd);
    }),
  );
}

export async function runTool(
  {
    packageName,
    binary,
    message,
    root,
    action,
  }: {
    packageName: KnownPackageName;
    binary: string;
    message: string | undefined;
    root: boolean;
    action: ToolAction | undefined;
  },
  args: string[],
): Promise<void> {
  const { signal, reporter } = getRunContext();

  const config = await loadValidatedConfig(undefined, { reporter });

  const projectRoot = config.context.root;

  const cwd = root ? projectRoot : process.cwd();

  const rebased = await rebaseOperands(args, cwd);

  const resolved:
    | readonly string[]
    | ToolRuns = action === undefined ? rebased : await action(rebased, config);

  const runs = "runs" in resolved ? resolved.runs : [resolved];

  const binaryPath = await resolveBinary(projectRoot, packageName, binary);

  if (message !== undefined) {
    reporter.info(message);
  }

  // @debt concurrent runs share the terminal, so their diagnostics interleave with no label naming the run that reported them, and nothing bounds how many run at once
  const exitCodes = await Promise.all(
    runs.map((runArgs) => {
      return runNodeFile(binaryPath, runArgs, {
        cwd,
        signal,
      });
    }),
  );

  process.exitCode = exitCodes.find((code) => code !== 0) ?? 0;

  if (message !== undefined && process.exitCode === 0) {
    reporter.info(successMessage);
  }
}
