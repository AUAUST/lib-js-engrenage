import { namesEntry } from "#metalbrain/records/operations/namesEntry.ts";
import { splitRecordSite } from "#metalbrain/records/utils/splitRecordSite.ts";
import type { Filesystem } from "#foundation/filesystem";
import type { CitationPolicy } from "#metalbrain/records/ports";
import type { RecordSiteContext } from "#metalbrain/records/types";

const owner = String.raw`[A-Za-z\d](?:[A-Za-z\d-]*[A-Za-z\d])?`;

const name = String.raw`[\w.-]+`;

const repositoryPattern = new RegExp(`^(${owner}/${name})$`, "u");

const issuePattern = new RegExp(
  String.raw`^(${owner}/${name})?#([1-9]\d*)$`,
  "u",
);

const shortIssuePattern = /^([a-z\d][a-z\d-]*)\.([1-9]\d*)$/u;

const urlPattern = new RegExp(
  String.raw`^https://github\.com/(${owner}/${name})(?:/issues/([1-9]\d*))?/?$`,
  "u",
);

const forms = "`<path>`, `<path>:<line>`, `<path>:<start>-<end>`, `#<n>`, `<repo>.<n>`, `<owner>/<repo>#<n>`, `<owner>/<repo>` or a GitHub issue or repository URL";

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
  context: RecordSiteContext | undefined,
) {
  const issue = issuePattern.exec(site);

  if (issue !== null) {
    const [, qualified, number] = issue;

    const repository = qualified ?? (await context?.repository());

    if (repository === undefined) {
      throw new Error(
        `site \`${site}\` names an issue of no known current repository: write it as \`<owner>/<repo>${site}\``,
      );
    }

    return `${repository}#${number}`;
  }

  const short = shortIssuePattern.exec(site);

  if (short === null) {
    return;
  }

  const [, alias = "", number] = short;

  if (context === undefined) {
    throw new Error(
      `site \`${site}\` names an issue in a short form: write it as \`<owner>/<repo>#${number}\``,
    );
  }

  const registry = await context.registry();

  const repository = registry.get(alias);

  if (repository === undefined) {
    throw new Error(
      `site \`${site}\` names the unregistered repository \`${alias}\`: write it as \`<owner>/<repo>#${number}\`; registered: ${[...registry.keys()].join(", ") || "none"}`,
    );
  }

  return `${repository}#${number}`;
}

async function resolveRepository(filesystem: Filesystem, site: string) {
  const url = urlPattern.exec(site);

  if (url !== null) {
    const [, repository, number] = url;

    return number === undefined ? repository : `${repository}#${number}`;
  }

  const [, repository] = repositoryPattern.exec(site) ?? [];

  const [first = ""] = site.split("/");

  return repository !== undefined && !(await namesEntry(filesystem, first))
    ? repository
    : undefined;
}

/**
 * The canonical form of a record site: a path as given; an issue as
 * `<owner>/<repo>#<n>`; a repository as `<owner>/<repo>`. An existing path wins;
 * `<owner>/<repo>` names a repository only when no root entry is named `<owner>`.
 * Short issue forms need `context`.
 *
 * @throws {Error} When the site fits no form or names nothing that resolves.
 */
export async function resolveRecordSite(
  filesystem: Filesystem,
  citations: Pick<CitationPolicy, "isLasting">,
  site: string,
  context?: RecordSiteContext,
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
