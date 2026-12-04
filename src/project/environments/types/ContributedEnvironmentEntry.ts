import type { EnvironmentEntry } from "#project/environments/ports/EnvironmentEntry.ts";

export interface ContributedEnvironmentEntry {
  readonly entry: EnvironmentEntry;
}
