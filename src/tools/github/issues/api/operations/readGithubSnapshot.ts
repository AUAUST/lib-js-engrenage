import { resolveWithin } from "#foundation/filesystem/index.ts";
import { parseJson } from "#foundation/json/index.ts";
import { validate } from "#foundation/options/index.ts";
import { githubSnapshotSchema } from "#tools/github/issues/api/config/schemas/githubSnapshotSchema.ts";
import { githubSnapshotFile } from "#tools/github/issues/api/constants.ts";
import type { ConfigResolver } from "#project/config/index.ts";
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
