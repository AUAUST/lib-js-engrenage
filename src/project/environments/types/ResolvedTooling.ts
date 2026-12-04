import type { ResolvedCodeEnvironment } from "#project/environments/types/ResolvedCodeEnvironment.ts";
import type { Globs } from "#types/Globs.ts";

export interface ResolvedTooling extends Omit<
  ResolvedCodeEnvironment,
  "generated" | "discovered"
> {
  readonly rootFiles: Globs;
}
