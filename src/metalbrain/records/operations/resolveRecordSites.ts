import { describeThrown } from "#foundation/thrown";
import { resolveRecordSite } from "#metalbrain/records/operations/resolveRecordSite.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { CitationPolicy } from "#metalbrain/records/ports";
import type { RecordSiteContext } from "#metalbrain/records/types";

// @debt settles each value and collects the refusals as `locateRecords` and `resolveStemArguments` do; one helper settling a list into results and reasons could serve all three
/**
 * The canonical form `resolveRecordSite` gives each of `sites`, in order;
 * `undefined` when `sites` is.
 *
 * @throws {Error} As `resolveRecordSite` throws, one line per refused site.
 */
export async function resolveRecordSites(
  filesystem: Filesystem,
  citations: Pick<CitationPolicy, "isLasting">,
  sites: readonly string[] | undefined,
  context: RecordSiteContext,
): Promise<string[] | undefined> {
  if (sites === undefined) {
    return;
  }

  const results = await Promise.allSettled(
    sites.map((site) => {
      return resolveRecordSite(filesystem, citations, site, context);
    }),
  );

  const resolved: string[] = [];

  const refused: string[] = [];

  for (const result of results) {
    if (result.status === "fulfilled") {
      resolved.push(result.value);
    } else {
      refused.push(describeThrown(result.reason));
    }
  }

  if (refused.length > 0) {
    throw new Error(refused.join("\n"));
  }

  return resolved;
}
