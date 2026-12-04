import type { TsconfigTarget } from "#project/tsconfig/index.ts";
import type { File } from "#types/File.ts";

export interface TsconfigStub {
  readonly file: File;
  readonly target: TsconfigTarget;
}
