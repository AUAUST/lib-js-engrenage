import { readFile, realpath } from "node:fs/promises";
import { findPackageJSON } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { looseObject, string } from "valibot";

import { createReporter } from "@auaust/extendo/reports";
import { detectPrinter } from "@auaust/extendo/scenarios";
import { entries } from "@auaust/toolkit/object";
import { isString } from "@auaust/toolkit/string";

import { pathExists } from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { describeThrown } from "#foundation/thrown";
import { checkBuildSources } from "#project/build";
// @debt reading the record through the pnpm surface loads its modules, and GitHub's and Git's, on every run of a project recording links
import {
  filter,
  find,
  includes,
  map,
  join as toolkitJoin,
} from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";

import { gitSourceHistory } from "#tools/git/adapters/gitSourceHistory.ts";
import {
  describeLinkedBuild,
  readLinks,
  restoreLinks,
  type Link,
} from "#tools/pnpm";
import { rebuildCommand, unlinkCommand } from "#tools/pnpm/constants";
import type { Directory } from "#types";
import type { LinkedRun } from "#workflows/cli/types";

const manifestSchema = looseObject({ name: string() });

async function warnRestored(
  restored: readonly string[],
  missing: readonly string[],
) {
  if (restored.length === 0 && missing.length === 0) {
    return;
  }

  const reporter = createReporter(await detectPrinter());

  if (restored.length > 0) {
    reporter.warn(
      `Restored the linked checkouts an install replaced: ${toolkitJoin(restored, ", ")}.`,
    );
  }

  for (const short of missing) {
    reporter.warn(
      `The checkout linked to ${short} is missing, so the installed package runs: run \`${unlinkCommand} ${short}\``,
    );
  }
}

function describeFixes(short: string) {
  return `run \`${rebuildCommand}\` in it, or \`${unlinkCommand} ${short}\` to run the installed package`;
}

async function findCheckoutExecutable(
  executableUrl: string,
  running: string,
  checkout: string,
  [short, { directory }]: readonly [string, Link],
) {
  const file = relative(running, await realpath(fileURLToPath(executableUrl)));

  const target = join(checkout, file);

  if (!(await pathExists(target))) {
    return new Error(
      `The checkout ${directory} linked to ${short} has no built ${file}: ${describeFixes(short)}`,
    );
  }

  return pathToFileURL(target).href;
}

// @debt checks every linked build on each run, and the running package's twice when the run defers to the checkout's executable, which checks again
async function describeStaleBuild([short, { directory }]: readonly [
  string,
  Link,
]) {
  try {
    return describeLinkedBuild(
      { short, directory },
      await checkBuildSources(directory, gitSourceHistory),
    );
  } catch (error) {
    return `The build of the checkout ${directory} linked to ${short} cannot be checked (${describeThrown(error)}): ${describeFixes(short)}`;
  }
}

async function listStaleBuilds(linked: readonly (readonly [string, Link])[]) {
  const described = await awaitAll(map(linked, describeStaleBuild));

  return filter(described, (stale) => stale !== undefined);
}

async function readPackageName(manifest: string) {
  const content = await readFile(manifest, "utf-8");

  const {
    name,
  } = validate(manifestSchema, parseJson(content, manifest), manifest);

  return name;
}

/**
 * Restores the links `consumer` records, which an install may have replaced;
 * when the running package is linked, checks the checkout's build is fresh and
 * finds its executable to run in place of this other copy. The builds of the
 * other linked checkouts never keep the run from going on.
 *
 * @returns `run` to run this copy's program, with a warning per other linked
 * checkout whose build is stale, unrecorded or unreadable, `defer` with the
 * checkout executable's URL to run instead, or `blocked` with the error naming
 * the fix when the checkout's build is older than its committed sources, ran
 * on uncommitted changes to them, is unrecorded, unreadable or lacks the
 * running executable's file.
 */
export async function resolveLinkedRun(
  executableUrl: string,
  consumer: Directory,
): Promise<LinkedRun> {
  const { restored, missing } = await restoreLinks(consumer);

  await warnRestored(restored, missing);

  const present = filter(entries(await readLinks(consumer)), ([short]) => {
    return !includes(missing, short);
  });

  const manifest = findPackageJSON(executableUrl);

  const name = manifest === undefined
    ? undefined
    : await readPackageName(manifest);

  const linked = find(present, ([, link]) => link.package === name);

  const others = filter(present, (entry) => entry !== linked);

  if (manifest === undefined || linked === undefined) {
    return { kind: "run", warnings: await listStaleBuilds(others) };
  }

  // @debt link management on a blocked build runs this copy, which is the stale checkout itself when its executables point at it; running the recorded installed package instead would free it from the checkout's state
  const stale = await describeStaleBuild(linked);

  if (stale !== undefined) {
    return { kind: "blocked", error: new Error(stale) };
  }

  const checkout = await realpath(linked[1].directory);

  const running = await realpath(dirname(manifest));

  if (checkout === running) {
    return { kind: "run", warnings: await listStaleBuilds(others) };
  }

  const found = await findCheckoutExecutable(
    executableUrl,
    running,
    checkout,
    linked,
  );

  return isString(found)
    ? { kind: "defer", url: found }
    : { kind: "blocked", error: found };
}
