import type { typeMeanings } from "#tools/github/issues/contract/constants.ts";

export type IssueType = keyof typeof typeMeanings;
