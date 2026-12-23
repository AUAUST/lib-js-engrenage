import type { IssueShape } from "#metalbrain/planning/issues/contract/types/IssueShape.ts";

export interface IssueContract {
  readonly sections: readonly string[];
  readonly shapes: readonly IssueShape[];
  readonly hints?: Readonly<Record<string, string>>;
  readonly modelsAfter?: string;
  readonly externalSections?: readonly string[];
  readonly hasHeader: boolean;
  readonly generated?: Readonly<Record<string, string>>;
  /**
   * Planning logs kept in one comment each, which an older body may still
   * hold as sections.
   */
  readonly logs?: readonly string[];
  readonly subIssues: "roadmap" | "references";
}
