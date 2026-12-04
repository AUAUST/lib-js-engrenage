import type { ManagedEnvironmentTsconfig } from "#project/tsconfig/types/ManagedEnvironmentTsconfig.ts";
import type { UnmanagedEnvironmentTsconfig } from "#project/tsconfig/types/UnmanagedEnvironmentTsconfig.ts";

export type ResolvedEnvironmentTsconfigOption =
  | ManagedEnvironmentTsconfig
  | UnmanagedEnvironmentTsconfig;
