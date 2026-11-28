import type { SourceCode } from "eslint";

export type SourceComment = ReturnType<SourceCode["getAllComments"]>[number];
