import { isAbsolute, resolve } from "node:path";

import { readTextFile } from "#metalbrain/files";
import type { GithubBodySource } from "#metalbrain/planning/issues/contract/types";
import type { Directory } from "#types";

export async function readGithubBody(
  source: GithubBodySource,
  cwd: Directory,
): Promise<string | undefined> {
  if (source.kind === "text") {
    return source.text;
  }

  if (source.kind === "unreadable") {
    return;
  }

  return readTextFile(
    isAbsolute(source.path) ? source.path : resolve(cwd, source.path),
  );
}
