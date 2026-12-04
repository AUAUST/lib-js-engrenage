import type { TsdownPlugin } from "tsdown";

import { createBuildSources } from "#project/build";
import type { Directory, File } from "#types";

export function createBuildSourcesPlugins(
  name: string,
  options: { root: Directory; inputs: readonly File[] },
): TsdownPlugin[] {
  const record = createBuildSources(options);

  return [
    {
      name,
      async buildStart() {
        await record.removePrevious();
      },
      buildEnd(error) {
        if (error === undefined) {
          record.add(this.getModuleIds());
        } else {
          record.fail();
        }
      },
      async closeBundle() {
        await record.write();
      },
    },
  ];
}
