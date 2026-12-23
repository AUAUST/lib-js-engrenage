import { getDotPath, safeParse } from "valibot";

import { isArray, isPlainObject, isString } from "@auaust/toolkit";

import { parseStem } from "#foundation/references";
import {
  checkIssueSpec,
  checkNesting,
  findContractMeaning,
  parseIssueBody,
  type ContractMeaning,
  type ContractNames,
  type IssueAudience,
  type IssueFinding,
  type ParsedIssueBody,
} from "#metalbrain/planning/issues/contract";
import { issueContracts } from "#metalbrain/planning/issues/contract/constants";
import { checkDraftBody } from "#metalbrain/planning/issues/drafts/utils/checkDraftBody.ts";
import { checkDraftHeader } from "#metalbrain/planning/issues/drafts/utils/checkDraftHeader.ts";
import { checkDraftReferences } from "#metalbrain/planning/issues/drafts/utils/checkDraftReferences.ts";
import { checkExternalDraft } from "#metalbrain/planning/issues/drafts/utils/checkExternalDraft.ts";
import { createManifestSchema } from "#metalbrain/planning/issues/drafts/utils/createManifestSchema.ts";
import { findCycles } from "#metalbrain/planning/issues/drafts/utils/findCycles.ts";
import { findReferenceStem } from "#metalbrain/planning/issues/drafts/utils/findReferenceStem.ts";
import { isClaimedStem } from "#metalbrain/planning/issues/drafts/utils/isClaimedStem.ts";
import { listDraftReferences } from "#metalbrain/planning/issues/drafts/utils/listDraftReferences.ts";
import { noteUncheckedProvides } from "#metalbrain/planning/issues/drafts/utils/noteUncheckedProvides.ts";
import {
  resolveStem,
  resolveStemRepository,
} from "#metalbrain/planning/issues/reads";
import type {
  Draft,
  DraftManifest,
  DraftsContext,
} from "#metalbrain/planning/issues/drafts/types";

function listRelations({ subIssues = [], blockedBy = [] }: DraftManifest) {
  return [
    ...subIssues.map((entry) => {
      return isString(entry) ? entry : entry.ref;
    }),
    ...blockedBy,
  ];
}

function findDraftRepository(stem: string, context: DraftsContext) {
  const parsed = parseStem(stem);

  return parsed === undefined
    ? resolveStemRepository(undefined, stem, context).repository
    : resolveStem(parsed, context).repository;
}

function checkManifest(
  draft: Draft,
  repository: string,
  context: DraftsContext,
): {
  findings: IssueFinding[];
  meaning?: ContractMeaning | undefined;
  manifest?: DraftManifest;
} {
  const value: unknown = draft.manifest.toJS();

  if (!isPlainObject(value)) {
    return {
      findings: [
        {
          rule: "manifest",
          message: "The draft has no manifest: start it with a frontmatter holding at least `title` and `type`.",
        },
      ],
    };
  }

  const meaning = findContractMeaning(
    context.contractNames,
    isString(value.type) ? value.type : undefined,
  );

  const result = safeParse(
    createManifestSchema(context.snapshot, repository, context.contractNames),
    value,
  );

  if (!result.success) {
    return {
      meaning,
      findings: result.issues.map((issue) => {
        const path = getDotPath(issue);

        return {
          rule: "manifest",
          message: path === null ? issue.message : `${path}: ${issue.message}`,
        };
      }),
    };
  }

  return {
    meaning,
    findings: [],
    manifest: result.output,
  };
}

function readBlockers(
  manifest: DraftManifest | undefined,
  contractNames: ContractNames,
): readonly string[] {
  const value = manifest?.[contractNames.fields.blockers];

  return isArray(value) ? value.filter(isString) : [];
}

export function checkDrafts(
  drafts: ReadonlyMap<string, Draft>,
  context: DraftsContext,
  {
    known = drafts,
    publishing,
    complete,
    audience,
  }: {
    known?: ReadonlyMap<string, Draft | undefined>;
    publishing?: ReadonlySet<string>;
    complete: boolean;
    audience?: IssueAudience;
  },
): ReadonlyMap<string, readonly IssueFinding[]> {
  const stems = new Set([...known.keys(), ...drafts.keys()]);
  const named = publishing ?? stems;
  const findings = new Map<string, IssueFinding[]>();
  const edges = new Map<string, string[]>();

  function describe(stem: string, draft: Draft) {
    const repository = findDraftRepository(stem, context);

    return [
      [stem, { draft, ...checkManifest(draft, repository, context) }] as const,
    ];
  }

  const described = new Map([
    ...[...drafts].flatMap(([stem, draft]) => describe(stem, draft)),
    ...[...known].flatMap(([stem, draft]) => {
      if (draft === undefined || drafts.has(stem)) {
        return [];
      }

      try {
        return describe(stem, draft);
      } catch {
        // @debt A known draft whose repository fails to resolve silently drops out of parent and cycle checks; only its own check reports why.
        return [];
      }
    }),
  ]);

  const parents = new Map(
    [...described].flatMap(([stem, { manifest }]) => {
      return listDraftReferences(manifest?.subIssues).map((reference) => {
        return [
          findReferenceStem(reference, context) ?? reference,
          stem,
        ] as const;
      });
    }),
  );

  for (const [stem, { manifest }] of described) {
    edges.set(
      stem,
      manifest === undefined
        ? []
        : listRelations(manifest)
            .map((reference) => findReferenceStem(reference, context))
            .filter((target): target is string => {
              return target !== undefined && stems.has(target);
            }),
    );
  }

  function findPlan(stem: string): {
    readonly plan: ParsedIssueBody | "unresolved" | undefined;
    readonly above?: string;
  } {
    const seen = new Set([stem]);

    let top = stem;

    for (
      let parent = parents.get(stem);
      parent !== undefined;
      parent = parents.get(parent)
    ) {
      const ancestor = described.get(parent);

      if (ancestor === undefined || seen.has(parent)) {
        return { plan: "unresolved" };
      }

      if (ancestor.meaning === "plan") {
        return { plan: parseIssueBody(ancestor.draft.body) };
      }

      seen.add(parent);

      top = parent;
    }

    // @debt The nearest plan above a published issue without a local parent is never fetched, so a draft under one skips the **Provides** check.
    return isClaimedStem(top)
      ? { plan: "unresolved", above: top }
      : { plan: undefined };
  }

  for (const [
    stem,
    { draft, findings: manifestFindings, meaning, manifest },
  ] of described) {
    if (!drafts.has(stem)) {
      continue;
    }

    const repository = findDraftRepository(stem, context);

    const parsed = parseIssueBody(draft.body);

    const { plan, above } = findPlan(stem);

    findings.set(stem, [
      ...manifestFindings,
      ...checkDraftBody(
        draft.body,
        meaning,
        readBlockers(manifest, context.contractNames),
        context.contractNames,
        context.wordCaps,
        {
          subIssues: listDraftReferences(manifest?.subIssues).length,
          complete,
          audience,
        },
      ),
      ...checkIssueSpec(parsed, {
        plan,
        trivial: (
          manifest?.[context.contractNames.fields.complexity] ===
          context.contractNames.options.trivial
        ),
        subIssues: listDraftReferences(manifest?.subIssues).length,
      }),
      ...noteUncheckedProvides(parsed, above),
      ...checkNesting(meaning, described.get(parents.get(stem) ?? "")?.meaning),
      ...checkExternalDraft(draft.body, meaning, {
        repository,
        current: context.repository,
        created: parseStem(stem)?.kind === "draft",
        contractNames: context.contractNames,
      }),
      ...checkDraftHeader(
        draft.body,
        meaning === undefined ? undefined : issueContracts[meaning],
        parents.get(stem),
      ),
      ...checkDraftReferences(draft.body, manifest, named, repository, context),
    ]);
  }

  for (const cycle of findCycles(edges)) {
    const first = cycle.find((stem) => findings.has(stem)) ?? "";

    findings.get(first)?.push({
      rule: "cycle",
      message: `Cycle through \`subIssues\` or \`blockedBy\`: ${cycle.join(" → ")}.`,
    });
  }

  return findings;
}
