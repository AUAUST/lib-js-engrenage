import {
  isSameIssue,
  type IssueLocation,
} from "#tools/github/issues/contract/index.ts";
import { createIssueCache } from "#tools/github/issues/reads/operations/createIssueCache.ts";
import { resolveIssueReadContext } from "#tools/github/issues/reads/operations/resolveIssueReadContext.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { IssueWriteRecorder } from "#tools/github/issues/reads/types/IssueWriteRecorder.ts";

/**
 * Writes the copy of each written issue and of each cached issue listing one from
 * what GitHub holds now, without conditional requests, since GitHub's answer to
 * them after a related issue's write is unverified.
 */
async function refreshWritten(
  config: LoadedConfig,
  written: readonly IssueLocation[],
): Promise<void> {
  if (written.length === 0) {
    return;
  }

  // @debt resolves a read context and GitHub client of its own, though `comment` and `close` already hold both
  const cache = createIssueCache(await resolveIssueReadContext(config));

  const listing = await cache.findListing(written);

  const locations = [...written, ...listing].filter((location, index, all) => {
    return all.findIndex((other) => isSameIssue(other, location)) === index;
  });

  await Promise.all(
    locations.map(async (location) => {
      await cache.refresh(location, await cache.read(location), {
        conditional: false,
      });
    }),
  );
}

/**
 * Runs `write`, then refreshes the cached copy of each issue it reports through
 * `wrote` and of each cached issue listing one among its sub-issues or blocked-by,
 * whether `write` succeeds or fails, so the cache holds what GitHub received.
 *
 * @throws {AggregateError} When `write` fails and the refresh after it fails too.
 */
export async function refreshAfterWrites<Result>(
  config: LoadedConfig,
  write: (wrote: IssueWriteRecorder) => Promise<Result>,
): Promise<Result> {
  const written: IssueLocation[] = [];

  function wrote(location: IssueLocation) {
    written.push(location);
  }

  let result: Result;

  try {
    result = await write(wrote);
  } catch (error) {
    try {
      await refreshWritten(config, written);
    } catch (refreshError) {
      throw new AggregateError(
        [error, refreshError],
        "The issue write failed, then refreshing the cached copies of the issues it wrote failed too",
        { cause: refreshError },
      );
    }

    throw error;
  }

  await refreshWritten(config, written);

  return result;
}
