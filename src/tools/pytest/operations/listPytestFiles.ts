import { array, looseObject, optional, string } from "valibot";

import { validate } from "#foundation/options";
import { conftestFile, pytestDefaultTestFiles } from "#tools/pytest/constants";
import type { LoadedConfig } from "#project/config";
import type { Globs } from "#types";

const pytestFilesSchema = looseObject({
  python_files: optional(array(string()), pytestDefaultTestFiles),
});

/**
 * The files pytest reads tests and fixtures from: the test module globs of
 * the resolved `pytest` key's `python_files`, pytest's defaults without it,
 * and `conftest.py`.
 */
export async function listPytestFiles(config: LoadedConfig): Promise<Globs> {
  const {
    python_files: testFiles,
  } = validate(pytestFilesSchema, await config.resolve("pytest"), "pytest");

  return [...testFiles, conftestFile];
}
