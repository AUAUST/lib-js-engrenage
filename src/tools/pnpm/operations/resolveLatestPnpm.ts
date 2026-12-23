import { array, pipe, regex, string, union } from "valibot";

import { createExecutable } from "@auaust/extendo/executables";
import { last, toArray, toSorted } from "@auaust/toolkit/array";

import { validate } from "#foundation/options";
import { compareVersions } from "#project/package";
import type { Directory } from "#types";

const releaseSchema = pipe(string(), regex(/^\d+\.\d+\.\d+$/));

export async function resolveLatestPnpm(
  root: Directory,
  range: string,
): Promise<string> {
  const { stdout } = await createExecutable("pnpm")(
    ["view", `pnpm@${range}`, "version", "--json"],
    { cwd: root },
  );

  const versions = validate(
    union([releaseSchema, array(releaseSchema)]),
    JSON.parse(stdout),
    `pnpm view pnpm@${range}`,
  );

  const latest = last(toSorted(toArray(versions), compareVersions));

  if (latest === undefined) {
    throw new Error(`No pnpm release within ${range} found`);
  }

  return latest;
}
