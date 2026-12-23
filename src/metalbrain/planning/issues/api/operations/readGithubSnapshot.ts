import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { resolveWithin } from "#metalbrain/files";
import { githubSnapshotSchema } from "#metalbrain/planning/issues/api/config/schemas/githubSnapshotSchema.ts";
import { locateGithubSnapshot } from "#metalbrain/planning/issues/api/utils/locateGithubSnapshot.ts";
import type { GithubSnapshot } from "#metalbrain/planning/issues/api/types";
import type { PlanningHost } from "#metalbrain/planning/issues/host";

export async function readGithubSnapshot({
  workspace,
}: PlanningHost): Promise<GithubSnapshot | undefined> {
  const path = resolveWithin(workspace.root, locateGithubSnapshot(workspace));

  const content = await workspace.filesystem.read(path);

  if (content !== undefined) {
    return validate(githubSnapshotSchema, parseJson(content, path), path);
  }
}
