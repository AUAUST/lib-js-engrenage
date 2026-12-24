import type { Globs } from "#types";

export interface ResolvedFiles {
  readonly generated: Globs;
  readonly fixtures: Globs;
  readonly published: Globs;
  readonly private: Globs;
}
