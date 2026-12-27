import { includes, join } from "@auaust/toolkit/array";

import { ensurePythonTool } from "#tools/uv/operations/ensurePythonTool.ts";
import { selectPythonDirectories } from "#tools/uv/operations/selectPythonDirectories.ts";
import { spawnUv } from "#tools/uv/operations/spawnUv.ts";
import type { LoadedConfig } from "#project/config";
import type { GateResult } from "#project/gate";
import type { Files } from "#types";

/**
 * Runs `tool` through `uv run` in each Python directory, once per argument
 * list `commands` returns, failing on an exit code outside `passing`, `[0]` by
 * default. Given `files`, from the project root, only directories holding one of
 * their Python files run, receiving those relative to themselves.
 *
 * @throws When uv is not installed, or a running directory's project lacks `tool`
 * or locks it outside the semver range `version`.
 */
export async function runPythonToolStep(
  config: LoadedConfig,
  {
    tool,
    version,
    commands,
    files,
    passing = [0],
  }: {
    tool: string;
    version?: string;
    commands(files: Files | undefined): readonly (readonly string[])[];
    files?: Files | undefined;
    passing?: readonly number[];
  },
): Promise<GateResult> {
  const directories = await selectPythonDirectories(config, files);

  const failures: string[] = [];

  for (const { dir, cwd, files: own } of directories) {
    await ensurePythonTool(cwd, tool, { version });

    for (const args of commands(own)) {
      const {
        exitCode,
        stdout,
        stderr,
      } = await spawnUv(["run", tool, ...args], { cwd });

      if (exitCode === undefined || !includes(passing, exitCode)) {
        failures.push(`In ${dir}:\n${stdout}${stderr}`);
      }
    }
  }

  return {
    ok: failures.length === 0,
    output: join(failures, "\n"),
  };
}
