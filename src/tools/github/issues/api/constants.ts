import { freeze } from "@auaust/toolkit/object";

import { metalbrainStateDirectory } from "#metalbrain/instructions/constants";
import type { File } from "#types";

export const githubApiVersion = "2026-03-10";

export const scopesHeader = "x-oauth-scopes";

export const requiredScopes = freeze({
  "repo": freeze(["repo"] as const),
  "read:org": freeze(["read:org", "write:org", "admin:org"] as const),
} as const);

export const githubSnapshotFile = `${metalbrainStateDirectory}/github.json` satisfies File;
