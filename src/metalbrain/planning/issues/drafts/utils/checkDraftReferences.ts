import { assemble } from "@auaust/toolkit/array";

import { listInlineCode, stripCode } from "#foundation/markdown";
import { parseWorkReference } from "#foundation/references";
import { textReferenceSource } from "#foundation/references/constants";
import { describeThrown } from "#foundation/thrown";
import { splitRepository } from "#metalbrain/planning/issues/api";
import { isForeignReference } from "#metalbrain/planning/issues/drafts/utils/isForeignReference.ts";
import { listDraftReferences } from "#metalbrain/planning/issues/drafts/utils/listDraftReferences.ts";
import { listManifestTexts } from "#metalbrain/planning/issues/drafts/utils/listManifestTexts.ts";
import { resolveStem } from "#metalbrain/planning/issues/reads";
import type { IssueFinding } from "#metalbrain/planning/issues/contract";
import type {
  DraftManifest,
  DraftsContext,
} from "#metalbrain/planning/issues/drafts/types";

function resolveReference(reference: string, context: DraftsContext) {
  const parsed = parseWorkReference(reference);

  if (parsed === undefined) {
    return;
  }

  try {
    return { parsed, ...resolveStem(parsed, context) };
  } catch (error) {
    return {
      parsed,
      error: describeThrown(error),
    };
  }
}

function checkReference(
  reference: string,
  stems: ReadonlySet<string>,
  repository: string,
  context: DraftsContext,
): IssueFinding[] {
  const resolved = resolveReference(reference, context);

  if (resolved === undefined) {
    return [
      {
        rule: "reference",
        message: `\`${reference}\` is not a reference: write \`#123\`, \`<owner>/<repo>#123\`, \`#{<repo>.123}\`, \`#{new-<slug>}\` or \`#{<repo>.new-<slug>}\`.`,
      },
    ];
  }

  if ("error" in resolved) {
    return [
      {
        rule: "reference",
        message: `\`${reference}\`: ${resolved.error}.`,
      },
    ];
  }

  const { parsed, stem } = resolved;

  if (
    repository !== context.repository &&
    parsed.kind === "issue" &&
    parsed.repository === undefined
  ) {
    return [
      {
        rule: "bare-reference",
        message: `\`${reference}\` is bare in a draft of ${repository}: write \`#{<repo>.${parsed.number}}\` with the registered name of the issue's repository, ${repository}'s included.`,
      },
    ];
  }

  return parsed.kind === "draft" && !stems.has(stem)
    ? [
        {
          rule: "outside-draft",
          message: `\`${reference}\` names the draft \`${stem}\`, outside the drafts it can resolve against: create it, or publish it with them.`,
        },
      ]
    : [];
}

function checkOwner(
  reference: string,
  repository: string,
  context: DraftsContext,
): IssueFinding[] {
  const { owner } = splitRepository(repository);

  const resolved = resolveReference(reference, context);

  return resolved === undefined ||
    "error" in resolved ||
    splitRepository(resolved.repository).owner.toLowerCase() ===
      owner.toLowerCase()
    ? []
    : [
        {
          rule: "sub-issue-owner",
          message: `\`${reference}\` is in another owner's repository: GitHub links a sub-issue only within its parent's owner, ${owner}.`,
        },
      ];
}

function listTextReferences(text: string, context: DraftsContext) {
  return [...stripCode(text).matchAll(new RegExp(textReferenceSource, "g"))]
    .map(([match]) => match)
    .filter((match) => {
      const parsed = parseWorkReference(match);

      return parsed === undefined || !isForeignReference(parsed, context);
    });
}

function noteCodeReferences(text: string): IssueFinding[] {
  return listInlineCode(text)
    .filter((code) => {
      return code.startsWith("#{") && parseWorkReference(code) !== undefined;
    })
    .map((code) => {
      return {
        rule: "code-reference",
        message: `\`${code}\` is in a code span, which publishes it as written: remove its backticks to link what it names.`,
        severity: "info",
      };
    });
}

/**
 * What keeps the references of a draft of `repository`, in its manifest and its
 * texts, from publishing as links, `stems` holding the drafts they may name.
 */
export function checkDraftReferences(
  body: string,
  manifest: DraftManifest | undefined,
  stems: ReadonlySet<string>,
  repository: string,
  context: DraftsContext,
): readonly IssueFinding[] {
  const subIssues = listDraftReferences(manifest?.subIssues);

  const texts = assemble(
    manifest !== undefined && listManifestTexts(manifest),
    [body],
  );

  const references = assemble(
    subIssues,
    manifest?.blockedBy,
    texts.flatMap((text) => listTextReferences(text, context)),
  );

  const findings = assemble(
    subIssues.flatMap((reference) => {
      return checkOwner(reference, repository, context);
    }),
    references.flatMap((reference) => {
      return checkReference(reference, stems, repository, context);
    }),
    texts.flatMap(noteCodeReferences),
  );

  return [...new Map(findings.map((found) => [found.message, found])).values()];
}
