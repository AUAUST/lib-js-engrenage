import type { ContributedEnvironmentEntry } from "#project/environments/types/ContributedEnvironmentEntry.ts";

export function getOptionsKey({ entry }: ContributedEnvironmentEntry): string {
  return `${entry.name}.options`;
}
