import type { LocatedResource } from "#project/config/types/LocatedResource.ts";

export interface ResolvedResources {
  list(flags?: {
    readonly committed?: boolean;
    readonly generated?: boolean;
    readonly formatted?: boolean;
    readonly linted?: boolean;
    readonly appendOnly?: boolean;
    readonly diffed?: boolean;
    /**
     * Whether the resource states the gate steps reading it.
     */
    readonly readBy?: boolean;
  }): readonly LocatedResource[];
  get(name: string): LocatedResource | undefined;
  path(name: string): string;
}
