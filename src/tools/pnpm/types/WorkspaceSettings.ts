import type { VerifyDependenciesBeforeRun } from "#tools/pnpm/types/VerifyDependenciesBeforeRun.ts";
import type { PackageName } from "#types/PackageName.ts";

/**
 * Settings sync adds to `pnpm-workspace.yaml` when missing, keeping the values
 * the project already sets.
 */
export interface WorkspaceSettings {
  allowBuilds: Readonly<Record<PackageName, boolean>>;
  minimumReleaseAgeExclude: readonly string[];
  verifyDepsBeforeRun: VerifyDependenciesBeforeRun;
}
