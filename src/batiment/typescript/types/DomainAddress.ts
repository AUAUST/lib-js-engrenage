import type { File } from "#types";

/**
 * The fields of a domain stating its package subpaths: what each takes, and what
 * its resolved node holds, `undefined` where the domain sets none.
 */
export interface DomainAddress {
  readonly specifier: {
    readonly input: string | undefined;
    readonly value: string | undefined;
  };
  readonly exports: {
    readonly input: Readonly<Record<string, File>> | undefined;
    readonly value: Readonly<Record<string, File>> | undefined;
  };
  readonly internals: {
    readonly input: boolean | undefined;
    readonly value: boolean | undefined;
  };
}
