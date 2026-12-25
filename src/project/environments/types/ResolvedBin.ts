import type { ResolvedCodeEnvironment } from "#project/environments/types/ResolvedCodeEnvironment.ts";
import type { File } from "#types";

export interface ResolvedBin extends ResolvedCodeEnvironment {
  readonly entries: Readonly<Record<string, File>> | undefined;
  readonly selfLink: boolean;
}
