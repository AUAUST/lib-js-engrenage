import { RequestError } from "@octokit/request-error";
import { parse } from "valibot";

import { isString } from "@auaust/toolkit";

import {
  createGithubClient,
  type GithubClient,
} from "#tools/github/issues/api/index.ts";
import { issueContracts } from "#tools/github/issues/contract/constants.ts";
import {
  checkNesting,
  findContractMeaning,
  isBlockingFinding,
  type IssueContract,
} from "#tools/github/issues/contract/index.ts";
import { createIssueLookup } from "#tools/github/issues/drafts/operations/createIssueLookup.ts";
import { createPublishedIssue } from "#tools/github/issues/drafts/operations/createPublishedIssue.ts";
import { detachSubIssues } from "#tools/github/issues/drafts/operations/detachSubIssues.ts";
import { fetchPublishedDraft } from "#tools/github/issues/drafts/operations/fetchPublishedDraft.ts";
import { finishPublishedIssue } from "#tools/github/issues/drafts/operations/finishPublishedIssue.ts";
import { linkPublishedIssue } from "#tools/github/issues/drafts/operations/linkPublishedIssue.ts";
import { readDraft } from "#tools/github/issues/drafts/operations/readDraft.ts";
import { readLocalDrafts } from "#tools/github/issues/drafts/operations/readLocalDrafts.ts";
import { renderPublishedBody } from "#tools/github/issues/drafts/operations/renderPublishedBody.ts";
import { resolveDraftsContext } from "#tools/github/issues/drafts/operations/resolveDraftsContext.ts";
import { resolvePublishedAncestors } from "#tools/github/issues/drafts/operations/resolvePublishedAncestors.ts";
import { resolveResplits } from "#tools/github/issues/drafts/operations/resolveResplits.ts";
import { updatePublishedIssue } from "#tools/github/issues/drafts/operations/updatePublishedIssue.ts";
import { writePlanningLogs } from "#tools/github/issues/drafts/operations/writePlanningLogs.ts";
import { checkDrafts } from "#tools/github/issues/drafts/utils/checkDrafts.ts";
import { createManifestSchema } from "#tools/github/issues/drafts/utils/createManifestSchema.ts";
import { findPublishedLocation } from "#tools/github/issues/drafts/utils/findPublishedLocation.ts";
import { isClaimedStem } from "#tools/github/issues/drafts/utils/isClaimedStem.ts";
import { listBodyLogs } from "#tools/github/issues/drafts/utils/listBodyLogs.ts";
import { listDraftReferences } from "#tools/github/issues/drafts/utils/listDraftReferences.ts";
import { listExternalWriteLogs } from "#tools/github/issues/drafts/utils/listExternalWriteLogs.ts";
import { listResplitLogs } from "#tools/github/issues/drafts/utils/listResplitLogs.ts";
import { parseReference } from "#tools/github/issues/drafts/utils/parseReference.ts";
import { resolveManifestTarget } from "#tools/github/issues/drafts/utils/resolveManifestTarget.ts";
import { resolveStemArguments } from "#tools/github/issues/drafts/utils/resolveStemArguments.ts";
import {
  locateDraft,
  parseStem,
  refreshAfterWrites,
  resolveStem,
  type IssueWriteRecorder,
} from "#tools/github/issues/reads/index.ts";
import type { Filesystem } from "#foundation/filesystem/index.ts";
import type { LoadedConfig } from "#project/config/index.ts";
import type { Draft } from "#tools/github/issues/drafts/types/Draft.ts";
import type { DraftsContext } from "#tools/github/issues/drafts/types/DraftsContext.ts";
import type { IssuesCheck } from "#tools/github/issues/drafts/types/IssuesCheck.ts";
import type { Publication } from "#tools/github/issues/drafts/types/Publication.ts";
import type { PublishedDraft } from "#tools/github/issues/drafts/types/PublishedDraft.ts";
import type { Resplit } from "#tools/github/issues/drafts/types/Resplit.ts";

function failed(lines: readonly string[]): IssuesCheck {
  return { lines, passed: false };
}

async function readDrafts(
  filesystem: Filesystem,
  stems: readonly string[],
): Promise<{ drafts: Map<string, Draft>; lines: string[] }> {
  const drafts = new Map<string, Draft>();
  const lines: string[] = [];

  for (const stem of stems) {
    const file = locateDraft(stem);

    const draft = await readDraft(filesystem, file);

    if (draft === undefined) {
      lines.push(`${stem}: no draft at ${file}`);
    } else {
      drafts.set(stem, draft);
    }
  }

  return { drafts, lines };
}

function toPublished(
  stem: string,
  draft: Draft,
  context: DraftsContext,
  client: GithubClient,
): PublishedDraft {
  const parsed = parseStem(stem);

  if (parsed === undefined) {
    throw new Error(`${stem} is not a draft stem`);
  }

  const { repository } = resolveStem(parsed, context);
  const value: unknown = draft.manifest.toJS();

  const type = draft.manifest.get("type");

  const meaning = findContractMeaning(
    context.contractNames,
    isString(type) ? type : undefined,
  );

  const contract:
    | IssueContract
    | undefined = meaning === undefined ? undefined : issueContracts[meaning];

  return {
    stem,
    origin: stem,
    draft,
    body: draft.body,
    remote: undefined,
    ancestors: [],
    meaning,
    contract,
    target: resolveManifestTarget(context.snapshot, repository),
    access: {
      repository,
      client,
      contractNames: context.contractNames,
    },
    manifest: parse(
      createManifestSchema(context.snapshot, repository, context.contractNames),
      value,
    ),
  };
}

function checkNewSegments(drafts: readonly PublishedDraft[]) {
  const listed = new Set(
    drafts
      .filter(({ meaning }) => meaning !== "segment")
      .flatMap(({ manifest }) => listDraftReferences(manifest.subIssues)),
  );

  return drafts
    .filter(({ stem, meaning, manifest }) => {
      return (
        !isClaimedStem(stem) &&
        meaning === "segment" &&
        listDraftReferences(manifest.subIssues).length > 0 &&
        !listed.has(`#{${stem}}`)
      );
    })
    .map(({ stem }) => {
      return `${stem}: changes the Segment's \`subIssues\` while the issue listing it is outside the set: publish them together`;
    });
}

async function checkNestedSegments({ drafts, context, lookup }: Publication) {
  const stems = new Set(drafts.map(({ stem }) => stem));

  const nested = await Promise.all(
    drafts
      .filter(({ meaning }) => meaning === "segment")
      .map(async ({ stem, manifest }) => {
        const types = await Promise.all(
          listDraftReferences(manifest.subIssues)
            .map((reference) => parseReference(reference))
            .filter((parsed) => parsed?.kind === "issue")
            .map((parsed) => {
              return {
                parsed,
                ...resolveStem(parsed, context),
              };
            })
            .filter(({ stem }) => !stems.has(stem))
            .map(async ({ repository, parsed }) => {
              const { type } = await lookup.find({
                repository,
                number: parsed.number,
              });

              return type;
            }),
        );

        return types.flatMap((type) => {
          return checkNesting(
            findContractMeaning(context.contractNames, type),
            "segment",
          ).map(({ message }) => `${stem}: ${message}`);
        });
      }),
  );

  return nested.flat();
}

export async function publishIssues(
  config: LoadedConfig,
  references: readonly string[],
): Promise<IssuesCheck> {
  const { filesystem } = config.context;

  const context = await resolveDraftsContext(config);

  const resolved = resolveStemArguments(references, context);

  const read = await readDrafts(filesystem, resolved.stems);

  if (resolved.lines.length > 0 || read.lines.length > 0) {
    return failed([...resolved.lines, ...read.lines]);
  }

  // @debt `complete: false` alone states that publish leaves required sections, a Segment's sub-issue count and the audience to readiness; the contract check could expose its readiness part apart instead of a flag.
  const checked = [
    ...checkDrafts(read.drafts, context, {
      known: await readLocalDrafts(filesystem),
      publishing: new Set(read.drafts.keys()),
      complete: false,
    }),
  ];

  const notes = checked.flatMap(([stem, found]) => {
    return found
      .filter(({ severity }) => severity === "info")
      .map(({ message }) => `${stem}: info: ${message}`);
  });

  const findings = checked.flatMap(([stem, found]) => {
    return found
      .filter(isBlockingFinding)
      .map(({ message }) => `${stem}: ${message}`);
  });

  const { lines, passed } = findings.length > 0
    ? failed(findings)
    : await publishChecked(config, context, read.drafts);

  return { lines: [...notes, ...lines], passed };
}

async function publishChecked(
  config: LoadedConfig,
  context: DraftsContext,
  checked: ReadonlyMap<string, Draft>,
): Promise<IssuesCheck> {
  const client = await createGithubClient();

  const drafts = [...checked].map(([stem, draft]) => {
    return toPublished(stem, draft, context, client);
  });

  const segments = checkNewSegments(drafts);

  if (segments.length > 0) {
    return failed(segments);
  }

  const publication: Publication = {
    config,
    context,
    client,
    drafts,
    lookup: createIssueLookup(client),
    numbers: new Map(),
  };

  const nested = await checkNestedSegments(publication);

  if (nested.length > 0) {
    return failed(nested);
  }

  const conflicts: string[] = [];

  for (const draft of drafts.filter(({ stem }) => isClaimedStem(stem))) {
    conflicts.push(...(await fetchPublishedDraft(publication, draft)));

    if (draft.remote === undefined) {
      continue;
    }

    publication.lookup.remember(
      {
        repository: draft.access.repository,
        number: draft.remote.number,
      },
      draft.remote,
    );

    for (const related of [
      ...draft.remote.subIssues,
      ...draft.remote.blockedBy,
    ]) {
      publication.lookup.remember(related, { id: related.id });
    }
  }

  if (conflicts.length > 0) {
    return failed(conflicts);
  }

  const chains = await resolvePublishedAncestors(publication);

  if (chains.length > 0) {
    return failed(chains);
  }

  const { resplits, lines } = await resolveResplits(publication);

  if (lines.length > 0) {
    return failed(lines);
  }

  try {
    return await refreshAfterWrites(config, (wrote) => {
      return writeDrafts(publication, resplits, wrote);
    });
  } catch (error) {
    throw explainRefusal(error, context.repository);
  }
}

function explainRefusal(error: unknown, current: string | undefined) {
  if (!(error instanceof RequestError)) {
    return error;
  }

  const repository = /\/repos\/([\w.-]+\/[\w.-]+)\//.exec(
    new URL(error.request.url).pathname,
  )?.[1];

  if (repository === undefined) {
    return error;
  }

  if (
    (error.status === 403 || error.status === 404) &&
    repository.toLowerCase() !== current?.toLowerCase()
  ) {
    return new Error(
      `${repository} refused the write (${error.status}): publishing there needs \`repo\` on a classic or \`gh\` token, or Issues read and write on ${repository} for a fine-grained token`,
      { cause: error },
    );
  }

  if (
    error.status === 422 &&
    /\/(?:sub_issues|dependencies\/blocked_by)$/.test(error.request.url)
  ) {
    return new Error(
      `GitHub refused a link on an issue of ${repository} (422): a sub-issue must share its parent's owner, and GitHub does not document blocked-by across repositories; ${error.message}`,
      { cause: error },
    );
  }

  return error;
}

async function writeDrafts(
  publication: Publication,
  resplits: readonly Resplit[],
  wrote: IssueWriteRecorder,
): Promise<IssuesCheck> {
  const { drafts, context, client, numbers } = publication;

  for (const draft of drafts.filter(({ stem }) => !isClaimedStem(stem))) {
    await createPublishedIssue(publication, draft);

    wrote(findPublishedLocation(draft, context, numbers));
  }

  const bodies = new Map<PublishedDraft, string>();

  for (const draft of drafts) {
    const location = findPublishedLocation(draft, context, numbers);

    const body = await renderPublishedBody(publication, draft);

    bodies.set(draft, body);

    wrote(location);

    await updatePublishedIssue(publication, draft, body);
  }

  for (const draft of drafts) {
    await detachSubIssues(publication, draft, wrote);
  }

  for (const draft of drafts) {
    await linkPublishedIssue(publication, draft, wrote);
  }

  const date = new Date().toISOString().slice(0, 10);

  await writePlanningLogs(
    client,
    [
      ...listBodyLogs(drafts, context, numbers),
      ...listResplitLogs(resplits, context, numbers, date),
      ...listExternalWriteLogs(drafts, context, numbers, date),
    ],
    wrote,
  );

  const diffs: string[] = [];

  const summaries: string[] = [];

  for (const draft of drafts) {
    const { diff, summary } = await finishPublishedIssue(
      publication,
      draft,
      bodies.get(draft) ?? draft.body,
    );

    diffs.push(...diff);

    summaries.push(summary);
  }

  return { lines: [...diffs, ...summaries], passed: true };
}
