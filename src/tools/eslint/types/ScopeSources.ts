import type {
  ContributedEnvironment,
  ResolvedTests,
} from "#project/environments/index.ts";
import type { ResolvedFiles } from "#project/structure/index.ts";

export interface ScopeSources {
  readonly environments: Readonly<
    Partial<Record<string, ContributedEnvironment>>
  >;
  readonly tests: ResolvedTests;
  readonly files: ResolvedFiles;
}
