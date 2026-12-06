import { realpath } from "node:fs/promises";
import { findPackageJSON } from "node:module";
import { dirname, join, relative } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

import { looseObject, string } from "valibot";

import { entries } from "@auaust/toolkit/object";
import { isString } from "@auaust/toolkit/string";

import { pathExists, readJsonFile } from "#foundation/filesystem";
import { validate } from "#foundation/options";
import { createReporter } from "#nexus/reports";
import { detectPrinter } from "#nexus/scenarios";
import { rebuildCommand, unlinkCommand } from "#tools/pnpm/constants";
import { findLinkedConsumer } from "#workflows/cli/operations/findLinkedConsumer.ts";
import type { Link, Links } from "#tools/pnpm";
import type { Directory } from "#types";

const manifestSchema = looseObject({ name: string() });

async function readRealpath(directory: Directory) {
  try {
    return await realpath(directory);
  } catch {
    return;
  }
}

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
      `Restored the linked checkouts an install replaced: ${restored.join(", ")}.`,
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

// @debt digests every source the build consumed on each run, and twice when the run defers to the checkout's executable, which checks again
async function checkFreshBuild(
  checkout: string,
  [short, { directory }]: readonly [string, Link],
) {
  const { checkBuildSources } = await import("#project/build");

  const state = await checkBuildSources(checkout);

  if (state === "unrecorded") {
    return new Error(
      `The checkout ${directory} linked to ${short} has no record of the sources its build consumed, so its build may be stale: ${describeFixes(short)}`,
    );
  }

  if (state === "stale") {
    return new Error(
      `The build of the checkout ${directory} linked to ${short} is older than its sources, so this run stops before running stale code: ${describeFixes(short)}`,
    );
  }
}

async function findLinkedPackage(manifest: string, links: Links) {
  const {
    name,
  } = validate(manifestSchema, await readJsonFile(manifest), manifest);

  return entries(links).find(([, { package: linked }]) => {
    return linked === name;
  });
}

/**
 * Restores the links the working project records, which an install may have
 * replaced; when the running package is linked, checks the checkout's build
 * is fresh and finds its executable to run in place of this other copy. Loads
 * nothing more without recorded links.
 *
 * @returns `run` to run this copy's program, `defer` with the checkout
 * executable's URL to run instead, or `blocked` with the error naming the fix
 * when the checkout's build is older than its sources, unrecorded or lacks the
 * running executable's file.
 */
export async function prepareLinkedRun(
  executableUrl: string,
): Promise<
  | { kind: "run" }
  | { kind: "defer"; url: string }
  | { kind: "blocked"; error: Error }
> {
  const run = { kind: "run" } as const;

  const consumer = await findLinkedConsumer();

  if (consumer === undefined) {
    return run;
  }

  // @debt reading the record through the pnpm surface loads its modules, and GitHub's and Git's, on every run of a project recording links
  const { readLinks, restoreLinks } = await import("#tools/pnpm");

  const { restored, missing } = await restoreLinks(consumer);

  await warnRestored(restored, missing);

  const manifest = findPackageJSON(executableUrl);

  if (manifest === undefined) {
    return run;
  }

  const [
    links,
    running,
  ] = await Promise.all([readLinks(consumer), realpath(dirname(manifest))]);

  const linked = await findLinkedPackage(manifest, links);

  if (linked === undefined) {
    return run;
  }

  const checkout = await readRealpath(linked[1].directory);

  if (checkout === undefined) {
    return run;
  }

  // @debt link management on a blocked build runs this copy, which is the stale checkout itself when its executables point at it; running the recorded installed package instead would free it from the checkout's state
  const stale = await checkFreshBuild(checkout, linked);

  if (stale !== undefined) {
    return { kind: "blocked", error: stale };
  }

  if (checkout === running) {
    return run;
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
