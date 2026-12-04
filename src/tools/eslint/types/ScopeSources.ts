import type {
  ContributedEnvironment,
  ResolvedTests,
} from "#project/environments";
import type { ResolvedFiles } from "#project/structure";

export interface ScopeSources {
  readonly environments: Readonly<
    Partial<Record<string, ContributedEnvironment>>
  >;
  readonly tests: ResolvedTests;
  readonly files: ResolvedFiles;
}
