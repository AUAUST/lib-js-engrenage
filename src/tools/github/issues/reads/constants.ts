import type { Directory, PackageName } from "#types";

export const issueDraftsDirectory = ".ai/issues/" satisfies Directory;

export const draftExtension = ".draft.md";

export const newDraftPrefix = "new-";

export const issueCache = "issues" satisfies PackageName;

export const issueCacheLifetime = 5 * 60 * 1000;

export const listPageSize = 100;
