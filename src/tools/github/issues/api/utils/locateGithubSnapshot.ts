import type { Workspace } from "#metalbrain/workspace";
import type { File } from "#types";

/**
 * Where the GitHub snapshot sits among the workspace's state files,
 * relative to its root.
 */
export function locateGithubSnapshot({
  stateDirectory,
}: Pick<Workspace, "stateDirectory">): File {
  return `${stateDirectory}/github.json`;
}
