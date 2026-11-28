export interface AdvisoryMessage {
  line: number;
  column: number;
  ruleId: string;
  message: string;
  severity: "warn" | "info";
}
