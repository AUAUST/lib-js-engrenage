import type { ManagedTsconfigFields } from "#project/tsconfig/types/ManagedTsconfigFields.ts";
import type { File } from "#types/File.ts";

export interface ManagedEnvironmentTsconfig extends ManagedTsconfigFields {
  readonly enabled: true;
  readonly path: File | undefined;
  readonly check: boolean;
}
