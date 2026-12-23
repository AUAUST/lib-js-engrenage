import { Document, isMap, isScalar, isSeq } from "yaml";

import { isString } from "@auaust/toolkit";
import { hasOwn, keys, record } from "@auaust/toolkit/object";

import { isSlug, toDraftReference } from "#foundation/references";
import { newDraftPrefix } from "#foundation/references/constants";
import {
  findContractMeaning,
  type ContractNames,
  type IssueContract,
  type RoadmapEntry,
} from "#metalbrain/planning/issues/contract";
import {
  issueContracts,
  typeMeanings,
} from "#metalbrain/planning/issues/contract/constants";
import { headerPlaceholder } from "#metalbrain/planning/issues/drafts/constants";
import { readDraft } from "#metalbrain/planning/issues/drafts/operations/readDraft.ts";
import { resolveDraftsContext } from "#metalbrain/planning/issues/drafts/operations/resolveDraftsContext.ts";
import { findReferenceStem } from "#metalbrain/planning/issues/drafts/utils/findReferenceStem.ts";
import { listManifestOptions } from "#metalbrain/planning/issues/drafts/utils/listManifestOptions.ts";
import { renderDraft } from "#metalbrain/planning/issues/drafts/utils/renderDraft.ts";
import { resolveManifestTarget } from "#metalbrain/planning/issues/drafts/utils/resolveManifestTarget.ts";
import { resolveReferenceStem } from "#metalbrain/planning/issues/drafts/utils/resolveReferenceStem.ts";
import {
  locateDraft,
  resolveStemRepository,
} from "#metalbrain/planning/issues/reads";
import type { Filesystem } from "#metalbrain/files";
import type { DraftsContext } from "#metalbrain/planning/issues/drafts/types";
import type { PlanningHost } from "#metalbrain/planning/issues/host";
import type { File } from "#types";

interface Placement {
  readonly parent?: string | undefined;
  readonly after?: string | undefined;
}

function findMeaning(contractNames: ContractNames, type: string) {
  const input = type.toLowerCase();

  const meanings = keys(typeMeanings);

  const meaning = (
    meanings.find((candidate) => candidate.toLowerCase() === input) ??
    meanings.find((candidate) => {
      return contractNames.types[candidate].toLowerCase() === input;
    })
  );

  if (meaning === undefined) {
    throw new Error(
      `Unknown issue type \`${type}\`: use a meaning or its GitHub name, ${meanings
        .map((candidate) => `${candidate} (${contractNames.types[candidate]})`)
        .join(", ")}`,
    );
  }

  return meaning;
}

async function chooseSlug(
  filesystem: Filesystem,
  prefix: string,
  type: string,
  given: string | undefined,
) {
  if (given !== undefined) {
    const slug = given.startsWith(newDraftPrefix)
      ? given.slice(newDraftPrefix.length)
      : given;

    if (!isSlug(slug)) {
      throw new Error(
        `Invalid slug \`${slug}\`: use lowercase letters and digits separated by single hyphens`,
      );
    }

    if (/^\d+$/.test(slug)) {
      throw new Error(
        `Invalid slug \`${slug}\`: a bare \`${slug}\` names issue #${slug}, so a slug holds a letter`,
      );
    }

    if (await filesystem.exists(locateDraft(`${prefix}${slug}`))) {
      throw new Error(`${locateDraft(`${prefix}${slug}`)} exists`);
    }

    return slug;
  }

  for (let index = 1; ; index++) {
    const candidate = `${type}-${index}`.toLowerCase();

    if (!(await filesystem.exists(locateDraft(`${prefix}${candidate}`)))) {
      return candidate;
    }
  }
}

function readEntryReference(item: unknown) {
  if (isScalar(item)) {
    return item.value;
  }

  return isMap(item) ? item.get("ref") : undefined;
}

function findInsertion(
  items: readonly unknown[],
  after: string | undefined,
  file: File,
  context: Pick<DraftsContext, "repository" | "registry">,
) {
  if (after === undefined) {
    return items.length;
  }

  const stem = resolveReferenceStem(after, context);

  const index = items.findIndex((item) => {
    return (
      findReferenceStem(String(readEntryReference(item)), context) === stem
    );
  });

  if (index === -1) {
    throw new Error(
      `--after ${after}: ${toDraftReference(stem)} is not in \`subIssues\` of ${file}`,
    );
  }

  return index + 1;
}

async function listInParent(
  filesystem: Filesystem,
  context: Pick<DraftsContext, "contractNames" | "repository" | "registry">,
  stem: string,
  { parent, after }: Placement,
) {
  if (parent === undefined) {
    if (after !== undefined) {
      throw new Error(
        "--after places a draft among its parent's sub-issues: pass --parent too",
      );
    }

    return;
  }

  const file = locateDraft(resolveReferenceStem(parent, context));

  const draft = await readDraft(filesystem, file);

  if (draft === undefined) {
    throw new Error(
      `${parent} has no local draft at ${file}: claim it first with \`metalbrain planning issue claim ${parent}\``,
    );
  }

  const { manifest, body } = draft;

  const type = manifest.get("type");

  const meaning = findContractMeaning(
    context.contractNames,
    isString(type) ? type : undefined,
  );

  const reference = toDraftReference(stem);

  const entry: RoadmapEntry | string = (
    meaning !== undefined && issueContracts[meaning].subIssues === "roadmap"
  )
    ? {
        ref: reference,
        gist: "",
        sections: [],
      }
    : reference;

  if (!manifest.has("subIssues")) {
    manifest.set("subIssues", manifest.createNode([]));
  }

  const subIssues = manifest.get("subIssues", true);

  if (!isSeq(subIssues)) {
    throw new Error(`\`subIssues\` of ${file} is not a list`);
  }

  subIssues.items.splice(
    findInsertion(subIssues.items, after, file, context),
    0,
    manifest.createNode(entry),
  );

  subIssues.flow = false;

  await filesystem.write(file, renderDraft(manifest, body));
}

export async function createDraft(
  host: PlanningHost,
  type: string,
  {
    slug,
    repo,
    ...placement
  }: Placement & {
    readonly slug?: string | undefined;
    readonly repo?: string | undefined;
  },
): Promise<File> {
  const { filesystem } = host.workspace;

  const context = await resolveDraftsContext(host);

  const { snapshot, contractNames } = context;

  const meaning = findMeaning(contractNames, type);

  const {
    repository,
    short,
  } = resolveStemRepository(repo, "A draft without --repo", context);

  const prefix = `${short === undefined ? "" : `${short}.`}${newDraftPrefix}`;

  const target = resolveManifestTarget(snapshot, repository);

  const typeName = contractNames.types[meaning];

  const fields = target.types.find(({ name }) => name === typeName)?.fields;

  if (fields === undefined) {
    throw new Error(
      `The GitHub snapshot has no enabled type ${typeName}: map \`github.contract.types.${meaning}\` or run \`metalbrain github fetch\``,
    );
  }

  const stem = `${prefix}${await chooseSlug(filesystem, prefix, meaning, slug)}`;

  const contractMeaning = findContractMeaning(contractNames, typeName);

  const contract: IssueContract | undefined = contractMeaning === undefined
    ? undefined
    : issueContracts[contractMeaning];

  const manifest = new Document({
    title: "",
    type: typeName,
    labels: [],
    ...record(
      fields.map(({ name, dataType }) => {
        return [name, dataType === "multi_select" ? [] : null] as const;
      }),
    ),
    subIssues: [],
    blockedBy: [],
  });

  const options = listManifestOptions(target.labels, fields);

  const header = placement.parent !== undefined && contract?.hasHeader === true
    ? [headerPlaceholder]
    : [];

  const body = [
    ...header,
    ...(contract?.sections ?? [])
      .filter((section) => !hasOwn(contract?.generated ?? {}, section))
      .map((section) => {
        const hint = contract?.hints?.[section];

        return hint === undefined
          ? `## ${section}`
          : `## ${section}\n\n<!-- ${hint} -->`;
      }),
  ].join("\n\n");

  await listInParent(filesystem, context, stem, placement);

  const file = locateDraft(stem);

  await filesystem.write(file, renderDraft(manifest, body, options));

  return file;
}
