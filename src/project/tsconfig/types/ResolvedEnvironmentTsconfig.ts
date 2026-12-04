import type { ManagedTsconfigFields } from "#project/tsconfig/types/ManagedTsconfigFields.ts";
import type { File } from "#types/File.ts";

export interface ResolvedEnvironmentTsconfig extends ManagedTsconfigFields {
  readonly file: File | undefined;
  readonly check: boolean;
  readonly path: Promise<File | undefined>;
}
