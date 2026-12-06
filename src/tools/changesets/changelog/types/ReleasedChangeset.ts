/**
 * The part of a changeset changesets passes to a changelog formatter that
 * the format reads: its ID, its summary and the commit that added it,
 * when git knows it.
 */
export interface ReleasedChangeset {
  readonly id: string;
  readonly summary: string;
  readonly commit?: string;
}
