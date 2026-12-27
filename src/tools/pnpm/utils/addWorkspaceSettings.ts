import { isMap, isScalar, isSeq, type Document } from "yaml";

import { filter, some } from "@auaust/toolkit/array";
import { entries } from "@auaust/toolkit/object";

import { pnpmWorkspaceFile } from "#constants";
import { workspaceSettings } from "#tools/pnpm/constants";

export function addWorkspaceSettings(document: Document): boolean {
  const builds = document.get("allowBuilds", true);

  if (builds !== undefined && !isMap(builds)) {
    throw new Error(
      `allowBuilds in ${pnpmWorkspaceFile} must be a YAML mapping`,
    );
  }

  const excluded = document.get("minimumReleaseAgeExclude", true);

  if (excluded !== undefined && !isSeq(excluded)) {
    throw new Error(
      `minimumReleaseAgeExclude in ${pnpmWorkspaceFile} must be a YAML sequence`,
    );
  }

  let changed = false;

  for (const [name, allowed] of entries(workspaceSettings.allowBuilds)) {
    const path = ["allowBuilds", name];

    if (document.hasIn(path)) {
      continue;
    }

    document.setIn(path, allowed);

    changed = true;
  }

  const missing = filter(
    workspaceSettings.minimumReleaseAgeExclude,
    (pattern) => {
      return !some(excluded?.items, (item) => {
        return isScalar(item) && item.value === pattern;
      });
    },
  );

  if (missing.length > 0) {
    if (excluded === undefined) {
      document.set("minimumReleaseAgeExclude", document.createNode(missing));
    } else {
      for (const pattern of missing) {
        excluded.add(pattern);
      }
    }

    changed = true;
  }

  if (!document.has("verifyDepsBeforeRun")) {
    document.set("verifyDepsBeforeRun", workspaceSettings.verifyDepsBeforeRun);

    changed = true;
  }

  return changed;
}
