import type { Directory } from "#types/Directory.ts";

export interface IssueCheckout {
  readonly repository: string;
  readonly root: Directory;
  readonly ref: string;
}
