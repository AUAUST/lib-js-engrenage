import type { Directory } from "#types";

export interface Alias {
  readonly key: string;
  readonly target: string;
  readonly source: string;
  readonly path?: Directory;
}
