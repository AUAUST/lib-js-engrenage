import { createHash } from "node:crypto";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { dirname } from "node:path";

import { join, map } from "@auaust/toolkit/array";
import { trim } from "@auaust/toolkit/string";

import { readTextFile, resolveWithin } from "#foundation/filesystem";
import { listIgnoredOutputs } from "#project/generators";
import { hashTrees } from "#tools/git";
import { runGate } from "#workflows/gate/operations/runGate.ts";
import { formatGateEntry } from "#workflows/gate/utils/formatGateEntry.ts";
import type { LoadedConfig } from "#project/config";
import type { Directory } from "#types";

// @debt a run ending before its checks has its tree hashed after the gate released its lock, so another gate's fixes can land in between
async function hashCurrentTree(
  config: LoadedConfig,
  root: Directory,
): Promise<string> {
  const { selected } = await hashTrees(root, {
    mode: "worktree",
    include: await listIgnoredOutputs(config),
  });

  return selected;
}

export async function checkAgentStop(
  config: LoadedConfig,
  identity: { runtime: string; session: string; agent: string },
): Promise<string | undefined> {
  const {
    failures,
    tree: checked,
  } = await runGate(config, { mode: "worktree" });

  const { root } = config.context;

  const resources = await config.resolve("resources");

  const key = createHash("sha256")
    .update(
      JSON.stringify([identity.runtime, identity.session, identity.agent]),
    )
    .digest("hex");

  const marker = resolveWithin(resources.path("cache.gate"), "stops", key);

  if (failures.length === 0) {
    return void (await rm(marker, { force: true }));
  }

  const tree = checked ?? (await hashCurrentTree(config, root));

  const stopped = await readTextFile(marker);

  if (trim(stopped) === tree) {
    return;
  }

  await mkdir(dirname(marker), { recursive: true });

  await writeFile(marker, `${tree}\n`);

  return `${join(map(failures, formatGateEntry), "\n")}\nFix them and stop again. If you must stop now, list these failures in your report and stop again without changing any file: the commit gate still refuses this tree.\n`;
}
