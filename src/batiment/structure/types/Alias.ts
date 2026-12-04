import type { Directory } from "#types/Directory.ts";

export interface Alias {
  readonly key: string;
  readonly target: string;
  readonly source: string;
  readonly path?: Directory;
}
