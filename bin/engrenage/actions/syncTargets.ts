import { listSyncOptions } from "#project/sync/index";
import { loadRunConfig } from "#tools/nexus/index";

// @debt lists the sync targets apart from the options loader and the action, each running `listSyncOptions` over the cached config again
export default async function (): Promise<readonly string[]> {
  const {
    targets,
  } = await listSyncOptions(await loadRunConfig({ validated: false }));

  return targets;
}
