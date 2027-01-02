import { createMappedProject } from "#tests/helpers/createMappedProject.ts";
import { syncProjectMap } from "#tests/helpers/syncProjectMap.ts";

export async function syncMappedProject(peers?: number, published?: boolean) {
  const project = createMappedProject(peers, published);

  return syncProjectMap(project);
}
