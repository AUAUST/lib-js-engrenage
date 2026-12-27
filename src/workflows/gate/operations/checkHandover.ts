import { array, object, string, type GenericSchema } from "valibot";

import { map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { startsWith } from "@auaust/toolkit/string";

import { readTextFile, resolveWithin } from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import {
  isOnMainBranch,
  listUncompletedHandovers,
  readCommit,
  writeIndexTree,
  type CommitMessage,
} from "#tools/git";
import { handoverType } from "#tools/git/constants";
import { deferredFailuresFile } from "#workflows/gate/constants";
import type { LoadedConfig } from "#project/config";
import type { Directory } from "#types";
import type {
  DeferredFailures,
  GateEntry,
  GateReport,
} from "#workflows/gate/types";

const step = "handover";

const mergedRevision = "MERGE_HEAD";

const deferredSchema: GenericSchema<unknown, DeferredFailures> = object({
  tree: string(),
  failures: array(object({ step: string(), output: string() })),
});

async function readDeferredFailures(
  config: LoadedConfig,
): Promise<readonly GateEntry[]> {
  const resources = await config.resolve("resources");

  const file = resolveWithin(
    resources.path("cache.gate"),
    deferredFailuresFile,
  );

  const content = await readTextFile(file);

  if (content === undefined) {
    return [];
  }

  const {
    tree,
    failures,
  } = validate(deferredSchema, parseJson(content, file), file);

  return tree === (await writeIndexTree(config.context.root)) ? failures : [];
}

// @debt an octopus merge is checked on its first merged branch only, the one `MERGE_HEAD` resolves to
// @debt a fast-forward and a cherry-pick run no commit hook, so either still brings an uncompleted handover into the main branch
async function checkMerged(root: Directory): Promise<GateEntry[]> {
  const merged = await readCommit(root, mergedRevision);

  if (merged === undefined) {
    return [];
  }

  const handovers = await listUncompletedHandovers(root, merged, "HEAD");

  return map(handovers, ({ abbreviated, subject }) => {
    return {
      step,
      output: `The merge brings ${abbreviated} (${subject}) into the main branch, which no later commit completes: on the merged branch, commit the finished work under another type, then merge again.`,
    };
  });
}

/**
 * Decides on the failures `deferGateFailures` left for the commit of the staged
 * tree: a handover commit lands with them as a warning, any other fails. On
 * the main branch, refuses a handover commit, and a merge bringing one that no
 * later commit completes.
 */
export async function checkHandover(
  config: LoadedConfig,
  { subject }: CommitMessage,
): Promise<GateReport> {
  const { root } = config.context;

  const handover = startsWith(subject, `${handoverType}: `);

  const [
    deferred,
    main,
  ] = await awaitAll([readDeferredFailures(config), isOnMainBranch(root)]);

  if (!main) {
    return handover
      ? { failures: [], warnings: deferred }
      : { failures: deferred, warnings: [] };
  }

  const failures = [...deferred, ...(await checkMerged(root))];

  if (handover) {
    failures.push({
      step,
      output: `The main branch takes no \`${handoverType}\` commit: hold the work on another branch, with \`git switch -c <branch>\`, and commit it there.`,
    });
  }

  return { failures, warnings: [] };
}
