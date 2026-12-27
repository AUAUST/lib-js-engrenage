import { array, record, string } from "valibot";

import { filterMap } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";
import { trim } from "@auaust/toolkit/string";

import { isWithin, relativeWithin, resolve } from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { ruff } from "#tools/ruff/constants";
import { ensurePythonTool, selectPythonDirectories, spawnUv } from "#tools/uv";
import type { ImportReader } from "#batiment/structure";
import type { LoadedConfig } from "#project/config";
import type { File, Files } from "#types";

const importGraph = `${ruff} analyze graph`;

const importGraphSchema = record(string(), array(string()));

// @debt Ruff's graph does not tell an import inside a function from a module's own, so a cycle broken by a deferred import is still read as one
/**
 * Reads the imports between Python files, those under `TYPE_CHECKING` aside,
 * with each Python project's Ruff; given `files`, from the project root, only in
 * the Python directories holding one of them.
 */
export function createRuffImportReader(
  config: LoadedConfig,
  files?: Files,
): ImportReader {
  const { root } = config.context;

  return async () => {
    const links = new Map<File, Files>();

    for (const { dir, cwd } of await selectPythonDirectories(config, files)) {
      await ensurePythonTool(cwd, ruff);

      const { exitCode, stdout, stderr } = await spawnUv(
        [
          "run",
          ruff,
          "analyze",
          "graph",
          "--quiet",
          "--no-type-checking-imports",
        ],
        { cwd },
      );

      if (exitCode !== 0) {
        throw new Error(`\`${importGraph}\` failed in ${dir}:\n${stderr}`);
      }

      if (trim(stdout) === "") {
        continue;
      }

      const graph = validate(
        importGraphSchema,
        parseJson(stdout, `${dir} (${importGraph})`),
        importGraph,
      );

      for (const [file, targets] of entries(graph)) {
        links.set(
          relativeWithin(root, resolve(cwd, file)),
          filterMap(targets, (target) => {
            const path = resolve(cwd, target);

            return isWithin(root, path)
              ? relativeWithin(root, path)
              : undefined;
          }),
        );
      }
    }

    return links;
  };
}
