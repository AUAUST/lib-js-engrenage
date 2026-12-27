import { assemble, map, some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { hasOwn } from "@auaust/toolkit/object";

import { resolveWithin } from "#foundation/filesystem";
import { syncFiles } from "#project/sync";
import { lintScript, testScript, workflowSets } from "#tools/github/constants";
import { renderWorkflowSet } from "#tools/github/operations/renderWorkflowSet.ts";
import type { LoadedConfig } from "#project/config";
import type { WorkflowSetName } from "#tools/github/types";

async function assertScripts(
  config: LoadedConfig,
  name: WorkflowSetName,
  required: readonly string[],
) {
  const packageJson = await config.resolve("packageJson");

  const scripts = packageJson.optional.scripts ?? {};

  for (const script of required) {
    if (!hasOwn(scripts, script)) {
      throw new Error(
        `${await config.resolve("packageJsonPath")} does not declare the "${script}" script that the ${name} workflows run`,
      );
    }
  }
}

/**
 * Rewrites the existing workflow files of the configured set, creating none.
 * Does nothing when `github.workflows` is `false` or no file of the set exists.
 *
 * @throws {Error} `package.json` lacks a script the workflows run.
 */
export async function syncWorkflowFiles(config: LoadedConfig) {
  const {
    workflows: name,
    testShards,
    lintJob,
  } = await config.resolve("github");

  if (name === false) {
    return;
  }

  const { root, filesystem } = await config.resolve("git");

  const workflows = await renderWorkflowSet(config, name);

  const syncs = map(workflows, ({ file, content }) => {
    return {
      file,
      update() {
        return content;
      },
    };
  });

  const exist = await awaitAll(
    map(syncs, ({ file }) => filesystem.exists(file)),
  );

  if (!some(exist, Boolean)) {
    return;
  }

  await assertScripts(
    config,
    name,
    assemble(
      workflowSets[name].scripts,
      testShards > 1 && [testScript],
      lintJob && [lintScript],
    ),
  );

  await syncFiles(
    {
      filesystem,
      path: (...paths) => resolveWithin(root, ...paths),
    },
    syncs,
  );
}
