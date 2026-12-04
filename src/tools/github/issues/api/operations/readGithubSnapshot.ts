import { resolveWithin } from "#foundation/filesystem";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { githubSnapshotSchema } from "#tools/github/issues/api/config/schemas/githubSnapshotSchema.ts";
import { githubSnapshotFile } from "#tools/github/issues/api/constants.ts";
import type { ConfigResolver } from "#project/config";
import type { GithubSnapshot } from "#tools/github/issues/api/types/GithubSnapshot.ts";

export async function readGithubSnapshot(
  config: ConfigResolver,
): Promise<GithubSnapshot | undefined> {
  const path = resolveWithin(config.context.root, githubSnapshotFile);

  const content = await config.context.filesystem.read(path);

  if (content !== undefined) {
    return validate(githubSnapshotSchema, parseJson(content, path), path);
  }
}
