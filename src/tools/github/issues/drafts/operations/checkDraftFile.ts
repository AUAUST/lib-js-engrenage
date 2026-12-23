import { basename, dirname, isAbsolute, join, relative } from "node:path";

import { parseWorkReference } from "#foundation/references";
import { describeThrown } from "#foundation/thrown";
import { readDraft } from "#tools/github/issues/drafts/operations/readDraft.ts";
import { readLocalDrafts } from "#tools/github/issues/drafts/operations/readLocalDrafts.ts";
import { resolveDraftsContext } from "#tools/github/issues/drafts/operations/resolveDraftsContext.ts";
import { checkDrafts } from "#tools/github/issues/drafts/utils/checkDrafts.ts";
import { locateDraft, resolveStem } from "#tools/github/issues/reads";
import {
  draftExtension,
  issueDraftsDirectory,
} from "#tools/github/issues/reads/constants";
import type {
  IssueAudience,
  IssueFinding,
} from "#tools/github/issues/contract";
import type { DraftsContext } from "#tools/github/issues/drafts/types";
import type { PlanningHost } from "#tools/github/issues/host";
import type { File } from "#types";

function findDraftStem(root: string, file: File) {
  const path = relative(root, file);
  const name = basename(path);

  const stem = name.slice(0, -draftExtension.length);

  return name.endsWith(draftExtension) &&
    stem !== "" &&
    join(dirname(path), "/") === issueDraftsDirectory
    ? stem
    : undefined;
}

function resolveDraftStem(
  root: string,
  draft: string,
  context: DraftsContext,
): string {
  const reference = parseWorkReference(draft);

  const stem = isAbsolute(draft)
    ? findDraftStem(root, draft)
    : reference && resolveStem(reference, context).stem;

  if (stem === undefined) {
    throw new Error(
      `\`${draft}\` is not a draft of this checkout: write a reference to one, such as \`new-<slug>\`, or the absolute path of a \`<ref>${draftExtension}\` file in ${join(root, issueDraftsDirectory)}.`,
    );
  }

  return stem;
}

/**
 * Checks the draft a reference or an absolute path names as `planning issue check`
 * checks it, once it names one of the project's own drafts directory.
 */
export async function checkDraftFile(
  host: PlanningHost,
  draft: string,
  audience: IssueAudience,
): Promise<readonly IssueFinding[]> {
  const { root, filesystem } = host.workspace;

  const context = await resolveDraftsContext(host);

  let stem: string;

  try {
    stem = resolveDraftStem(root, draft, context);
  } catch (error) {
    return [{ rule: "draft-location", message: describeThrown(error) }];
  }

  const file = locateDraft(stem);

  const content = await readDraft(filesystem, file);

  if (content === undefined) {
    return [
      {
        rule: "draft-missing",
        message: `No draft at \`${join(root, file)}\`.`,
      },
    ];
  }

  const checked = checkDrafts(new Map([[stem, content]]), context, {
    known: await readLocalDrafts(filesystem),
    complete: true,
    audience,
  });

  return checked.get(stem) ?? [];
}
