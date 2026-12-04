import type { IssueLocation } from "#tools/github/issues/contract/index.ts";
import type { IssueCopy } from "#tools/github/issues/reads/types/IssueCopy.ts";
import type { LocatedCopy } from "#tools/github/issues/reads/types/LocatedCopy.ts";
import type { StoredCopy } from "#tools/github/issues/reads/types/StoredCopy.ts";

/**
 * The cached copies of issues, each with its comment files, in the project's
 * cache directory.
 */
export interface IssueCache {
  /**
   * The copy of the issue at `location` with its comments and last refresh
   * time; `undefined` when it or one of its comment files is missing or
   * no longer parses.
   */
  read(location: IssueLocation): Promise<StoredCopy | undefined>;
  /**
   * Fetches the issue at `location` and writes its copy, refreshing `stored` with
   * conditional requests when `conditional` holds, otherwise fetching everything
   * again; resets the copy's age when every request answers `304`.
   */
  refresh(
    location: IssueLocation,
    stored: IssueCopy | undefined,
    options: { readonly conditional: boolean },
  ): Promise<IssueCopy>;
  /**
   * The paths of `copy`'s file and comment files relative to the project root,
   * with the line its body starts on.
   */
  locate(location: IssueLocation, copy: IssueCopy): LocatedCopy;
  /**
   * The issues whose copy lists one of `locations` among its sub-issues or
   * blocked-by, skipping copies that no longer parse.
   */
  findListing(
    locations: readonly IssueLocation[],
  ): Promise<readonly IssueLocation[]>;
}
