import { realpath } from "node:fs/promises";

import { some } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import { omit } from "@auaust/toolkit/object";

import { contentVariables, repositoryVariables } from "#tools/git/constants";
import { findRepositoryRoot } from "#tools/git/operations/findRepositoryRoot.ts";
import type { Directory } from "#types";

async function resolveRepositoryRoot(directory: Directory) {
  return realpath(await findRepositoryRoot(directory));
}

/**
 * The process's environment for git to work in the repository holding `root`:
 * without the variables naming a repository, and with those naming an index or
 * objects only when the process runs in that same working tree, as a hook does
 * in the committing one.
 */
export async function createGitEnvironment(
  root: Directory,
): Promise<NodeJS.ProcessEnv> {
  const environment = omit(process.env, ...repositoryVariables);

  if (!some(contentVariables, (name) => environment[name] !== undefined)) {
    return environment;
  }

  const [own, current] = await awaitAll([
    resolveRepositoryRoot(root),
    resolveRepositoryRoot(process.cwd()),
  ]);

  return own === current ? environment : omit(environment, ...contentVariables);
}
