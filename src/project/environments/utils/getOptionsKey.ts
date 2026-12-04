import type { ContributedEnvironmentEntry } from "#project/environments/types";

export function getOptionsKey({ entry }: ContributedEnvironmentEntry): string {
  return `${entry.name}.options`;
}
