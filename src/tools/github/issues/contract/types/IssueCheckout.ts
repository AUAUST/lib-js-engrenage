import type { Directory } from "#types";

export interface IssueCheckout {
  readonly repository: string;
  readonly root: Directory;
  readonly ref: string;
}
