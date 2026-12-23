export interface LinkedIssue {
  readonly id: number;
  readonly repository: string;
  readonly number: number;
  readonly state: "open" | "closed";
}
