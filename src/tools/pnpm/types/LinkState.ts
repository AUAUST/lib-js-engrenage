import type { BuildSourcesState } from "#project/build";

export interface LinkState {
  readonly short: string;
  readonly directory: string;
  readonly present: boolean;
  readonly holds: boolean;
  /**
   * How the checkout's build stands, `undefined` when the checkout is missing.
   */
  readonly build: BuildSourcesState | undefined;
  readonly peers: readonly {
    readonly name: string;
    readonly installed: string;
    readonly linked: string;
  }[];
}
