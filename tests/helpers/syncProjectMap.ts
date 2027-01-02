import { loadConfig } from "@auaust/engrenage/extensions";
import { syncAgents } from "@auaust/engrenage/metalbrain";

import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";
import type { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";

export async function syncProjectMap(
  project: ReturnType<typeof createTemporaryProject>,
) {
  hostMetalbrain(project);

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  await syncAgents(config);

  await config.context.filesystem.flush();

  return { project, config };
}
