import { isSeq, type YAMLMap } from "yaml";

import { filter, find, join } from "@auaust/toolkit/array";

import { listJobSteps } from "#tools/github/utils/listJobSteps.ts";
import { readTemplateMap } from "#tools/github/utils/readTemplateMap.ts";
import type { EntriesCheck } from "#tools/github/types";

const buildJob = "build";

const minimumNodeStep = "Set up the minimum Node.js";

const entriesStep = "Import the published entries";

function getStep(steps: readonly YAMLMap[], name: string): YAMLMap {
  const found = find(steps, (step) => step.get("name") === name);

  if (found === undefined) {
    throw new Error(`The workflow template lacks the step "${name}"`);
  }

  return found;
}

export function setEntriesCheck(
  jobs: YAMLMap,
  entriesCheck: EntriesCheck | undefined,
): void {
  const job = readTemplateMap(jobs.get(buildJob), `job ${buildJob}`);

  const steps = listJobSteps(job, buildJob);

  const setup = getStep(steps, minimumNodeStep);

  const check = getStep(steps, entriesStep);

  if (entriesCheck === undefined) {
    const list = job.get("steps");

    if (isSeq(list)) {
      list.items = filter(steps, (step) => {
        return step !== setup && step !== check;
      });
    }

    return;
  }

  setup.setIn(["with", "node-version"], entriesCheck.node);
  check.setIn(["env", "ENTRIES"], join(entriesCheck.entries, "\n"));
}
