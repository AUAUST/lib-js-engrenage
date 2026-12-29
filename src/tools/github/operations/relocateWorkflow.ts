import { isMap, type Document, type YAMLMap } from "yaml";

import { isString } from "@auaust/toolkit";
import { flatMap } from "@auaust/toolkit/array";

import { insertPairBefore } from "#foundation/yaml";
import { listJobSteps } from "#tools/github/utils/listJobSteps.ts";
import { readTemplateMap } from "#tools/github/utils/readTemplateMap.ts";
import type { Directory } from "#types";

function listSteps(jobs: YAMLMap): readonly YAMLMap[] {
  return flatMap(jobs.items, ({ key, value }) => {
    const name = String(key);

    return listJobSteps(readTemplateMap(value, `job ${name}`), name);
  });
}

// @debt the pnpm lockfile name repeats `tools/pnpm`'s `pnpm-lock.yaml` resource instead of reading its location
export function relocateWorkflow(
  document: Document,
  jobs: YAMLMap,
  directory: Directory,
): void {
  insertPairBefore(
    document,
    readTemplateMap(document.contents, "root"),
    "jobs",
    {
      key: "defaults",
      value: {
        run: { "working-directory": directory },
      },
      spaced: true,
    },
  );

  for (const step of listSteps(jobs)) {
    const options = step.get("with");

    if (!isMap(options)) {
      continue;
    }

    const nodeVersionFile = options.get("node-version-file");

    if (isString(nodeVersionFile)) {
      options.set("node-version-file", `${directory}/${nodeVersionFile}`);
    }

    if (options.get("cache") === "pnpm") {
      options.set("cache-dependency-path", `${directory}/pnpm-lock.yaml`);
    }

    if (options.has("publish-script")) {
      insertPairBefore(document, options, "publish-script", {
        key: "cwd",
        value: directory,
        spaced: false,
      });
    }
  }
}
