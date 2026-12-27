import nodeReleases from "node-releases/data/processed/envs.json" with { type: "json" };

import { includes } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import type { Runtime } from "#project/baseline/types";

function listNodeMajors(): number[] {
  const majors = new Set<number>();

  for (const { name, version } of nodeReleases) {
    if (name === "nodejs") {
      majors.add(Number.parseInt(version, 10));
    }
  }

  return [...majors];
}

/**
 * The frozen Node runtime of `major`.
 *
 * @throws {Error} node-releases does not list that major; the message names
 * `subject` as the setting.
 */
export function resolveNodeRuntime(
  major: number,
  subject: string,
): Extract<Runtime, { kind: "node" }> {
  if (!includes(listNodeMajors(), major)) {
    throw new Error(
      `${subject} is Node ${major}, which node-releases does not list. Update node-releases or check the major`,
    );
  }

  return freeze({
    kind: "node",
    major,
  });
}
