import type { TsconfigTarget } from "#project/tsconfig/index";
import type { File } from "#types/File";

export interface TsconfigStub {
  readonly file: File;
  readonly target: TsconfigTarget;
}
