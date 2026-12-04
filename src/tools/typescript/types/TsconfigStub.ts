import type { TsconfigTarget } from "#project/tsconfig";
import type { File } from "#types";

export interface TsconfigStub {
  readonly file: File;
  readonly target: TsconfigTarget;
}
