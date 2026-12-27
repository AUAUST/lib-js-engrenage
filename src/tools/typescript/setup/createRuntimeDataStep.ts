import { join } from "@auaust/toolkit/array";

import { baselineBrowserMapping, nodeReleases } from "#constants";
import type { Step } from "#project/steps";

const dataPackages = [baselineBrowserMapping, nodeReleases] as const;

export function createRuntimeDataStep(): Step {
  return {
    name: "runtime data",
    message: `Add ${join(dataPackages, ", ")} to the devDependencies?`,
    async isMissing({ hasDependency }) {
      for (const name of dataPackages) {
        if (!(await hasDependency(name))) {
          return true;
        }
      }

      return false;
    },
    async plan({ addDevDependency }) {
      for (const name of dataPackages) {
        await addDevDependency(name);
      }
    },
  };
}
