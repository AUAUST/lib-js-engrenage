import type { AgentProgress } from "#metalbrain/runtimes/types";

/**
 * A run's progress in one table cell, empty for a run briefed on no issue.
 */
export function formatAgentProgress(
  progress: AgentProgress | undefined,
): string {
  if (progress === undefined) {
    return "";
  }

  const { closes, towards, stalled } = progress;

  if (stalled) {
    return "stalled";
  }

  const parts = [
    ...(closes.length === 0 ? [] : [`closes ${closes.join(", ")}`]),
    ...(towards.length === 0 ? [] : [`towards ${towards.join(", ")}`]),
  ];

  return parts.length === 0 ? "-" : parts.join("; ");
}
