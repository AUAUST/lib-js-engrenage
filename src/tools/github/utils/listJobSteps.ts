import { isSeq, type YAMLMap } from "yaml";

import { map as toolkitMap } from "@auaust/toolkit/array";

import { readTemplateMap } from "#tools/github/utils/readTemplateMap.ts";

export function listJobSteps(job: YAMLMap, name: string): readonly YAMLMap[] {
  const steps = job.get("steps");

  if (!isSeq(steps)) {
    throw new Error(`The workflow template's job ${name} must list its steps`);
  }

  return toolkitMap(steps.items, (step) => {
    return readTemplateMap(step, `job ${name} step`);
  });
}
