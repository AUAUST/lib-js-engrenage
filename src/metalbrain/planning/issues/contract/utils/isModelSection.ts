import { issueContracts } from "#metalbrain/planning/issues/contract/constants";

const planSections = new Set<string>([
  ...issueContracts.plan.sections,
  ...issueContracts.plan.logs,
]);

export function isModelSection(name: string) {
  return !planSections.has(name);
}
