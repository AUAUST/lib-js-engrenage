import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { resolveWithin } from "#metalbrain/files";
import { githubSnapshotSchema } from "#tools/github/issues/api/config/schemas/githubSnapshotSchema.ts";
import { locateGithubSnapshot } from "#tools/github/issues/api/utils/locateGithubSnapshot.ts";
import type { GithubSnapshot } from "#tools/github/issues/api/types";
import type { PlanningHost } from "#tools/github/issues/host";

export async function readGithubSnapshot({
  workspace,
}: PlanningHost): Promise<GithubSnapshot | undefined> {
  const path = resolveWithin(workspace.root, locateGithubSnapshot(workspace));

  const content = await workspace.filesystem.read(path);

  if (content !== undefined) {
    return validate(githubSnapshotSchema, parseJson(content, path), path);
  }
}
