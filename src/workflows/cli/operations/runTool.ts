import { glob } from "node:fs/promises";
import { isAbsolute, posix, relative } from "node:path";

import { getRunContext } from "@auaust/extendo";
import { find, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { escapeRegExp, startsWith } from "@auaust/toolkit/string";

import { successMessage } from "#constants";
import { pathExists, resolve, toPosixPath } from "#foundation/filesystem";
import { globCharacters } from "#foundation/filesystem/constants";
import { resolveBinary } from "#foundation/processes";
import { loadRunConfig } from "#tools/extendo";
import { resolveInvocationDirectory } from "#tools/pnpm";
import { runNodeFile } from "#workflows/cli/operations/runNodeFile.ts";
import type { Directory, KnownPackageName } from "#types";
import type { ToolAction, ToolRuns } from "#workflows/cli/types";

const globSyntax = new RegExp(`[${escapeRegExp(globCharacters)}]`, "u");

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
  if (startsWith(arg, "-")) {
    return arg;
  }

  const path = resolve(from, arg);

  if (await pathExists(path)) {
    return toPosixPath(relative(to, path)) || ".";
  }

  if (
    !isAbsolute(arg) &&
    globSyntax.test(arg) &&
    (await matchesAny(arg, from))
  ) {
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

  return awaitAll(
    map(args, (arg) => {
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

  const config = await loadRunConfig();

  const projectRoot = config.context.root;

  const cwd = root ? projectRoot : process.cwd();

  const rebased = await rebaseOperands(args, cwd);

  const resolved:
    | readonly string[]
    | ToolRuns = action === undefined ? rebased : await action(rebased, config);

  const {
    runs,
    sequential = false,
  } = "runs" in resolved ? resolved : { runs: [resolved] };

  const binaryPath = await resolveBinary(projectRoot, packageName, binary);

  if (message !== undefined) {
    reporter.info(message);
  }

  function run(runArgs: readonly string[]): Promise<number> {
    return runNodeFile(binaryPath, runArgs, {
      cwd,
      signal,
    });
  }

  const exitCodes: number[] = [];

  if (sequential) {
    for (const runArgs of runs) {
      exitCodes.push(await run(runArgs));
    }
  } else {
    // @debt concurrent runs share the terminal, so their diagnostics interleave with no label naming the run that reported them, and nothing bounds how many run at once
    exitCodes.push(...(await awaitAll(map(runs, run))));
  }

  process.exitCode = find(exitCodes, (code) => code !== 0) ?? 0;

  if (message !== undefined && process.exitCode === 0) {
    reporter.info(successMessage);
  }
}
