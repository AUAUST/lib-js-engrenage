import {
  locateIssue,
  parseIssueReference,
  parseRepository,
  renderReference,
  type ReferenceContext,
} from "#foundation/references";
import { describeThrown } from "#foundation/thrown";
import { namesEntry } from "#metalbrain/records/operations/namesEntry.ts";
import { splitRecordSite } from "#metalbrain/records/utils/splitRecordSite.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { CitationPolicy } from "#metalbrain/records/ports";

const forms = "`<path>`, `<path>:<line>`, `<path>:<start>-<end>`, any issue reference, such as `<n>`, `<repo>.<n>` or `<owner>/<repo>#<n>`, or `<owner>/<repo>` or its GitHub URL";

async function resolvePath(
  filesystem: Filesystem,
  citations: Pick<CitationPolicy, "isLasting">,
  site: string,
) {
  const { path, start, end } = splitRecordSite(site);

  if (
    path === "" ||
    !((await namesEntry(filesystem, path)) || (await citations.isLasting(path)))
  ) {
    return;
  }

  if (start === undefined) {
    return site;
  }

  if (await filesystem.isDirectory(path)) {
    throw new Error(
      `site \`${site}\` gives lines to the directory \`${path}\`: name the directory alone`,
    );
  }

  if (start === 0 || (end !== undefined && end <= start)) {
    throw new Error(
      `site \`${site}\` names no line range: lines start at 1, and a range ends after it starts`,
    );
  }

  return site;
}

async function resolveIssue(
  site: string,
  context: ReferenceContext | undefined,
) {
  const reference = parseIssueReference(site);

  if (reference === undefined) {
    return;
  }

  const { repository, number } = reference;

  const full = repository === undefined
    ? undefined
    : parseRepository(repository);

  if (full !== undefined) {
    return renderReference({ repository: full, number });
  }

  if (context === undefined) {
    throw new Error(
      `site \`${site}\` names an issue in a short form: write it as \`<owner>/<repo>#${number}\``,
    );
  }

  try {
    return renderReference(await locateIssue(reference, context));
  } catch (error) {
    throw new Error(
      `site \`${site}\`, written in full as \`<owner>/<repo>#${number}\`: ${describeThrown(error)}`,
      { cause: error },
    );
  }
}

async function resolveRepository(filesystem: Filesystem, site: string) {
  const repository = parseRepository(site);

  const [first = ""] = site.split("/");

  return repository !== undefined && !(await namesEntry(filesystem, first))
    ? repository
    : undefined;
}

/**
 * The canonical form of a record site: a path as given; an issue as
 * `<owner>/<repo>#<n>`; a repository as `<owner>/<repo>`. An existing path wins;
 * `<owner>/<repo>` names a repository only when no root entry is named `<owner>`.
 * Issue forms without a full repository need `context`.
 *
 * @throws {Error} When the site fits no form or names nothing that resolves.
 */
export async function resolveRecordSite(
  filesystem: Filesystem,
  citations: Pick<CitationPolicy, "isLasting">,
  site: string,
  context?: ReferenceContext,
): Promise<string> {
  const resolved = (
    (await resolvePath(filesystem, citations, site)) ??
    (await resolveIssue(site, context)) ??
    (await resolveRepository(filesystem, site))
  );

  if (resolved === undefined) {
    throw new Error(
      `site \`${splitRecordSite(site).path}\` names no file or directory: write its path from the project root, or a site as ${forms}`,
    );
  }

  return resolved;
}
