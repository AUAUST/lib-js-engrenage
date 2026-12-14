import type { TsdownPlugin } from "tsdown";

import { createBuildSources, type BuildRecord } from "#project/build";
import type { Directory, File } from "#types";

export function createBuildSourcesPlugins(
  name: string,
  options: { root: Directory; inputs: readonly File[] },
): TsdownPlugin[] {
  let record: BuildRecord | undefined;

  function getRecord() {
    if (record === undefined) {
      throw new Error(`${name} ran before its build started`);
    }

    return record;
  }

  return [
    {
      name,
      async buildStart() {
        const {
          gitSourceHistory,
        } = await import("#tools/git/adapters/gitSourceHistory.ts");

        record = createBuildSources({ ...options, history: gitSourceHistory });

        await record.removePrevious();
      },
      buildEnd(error) {
        if (error === undefined) {
          getRecord().add(this.getModuleIds());
        } else {
          getRecord().fail();
        }
      },
      async closeBundle() {
        await getRecord().write();
      },
    },
  ];
}
