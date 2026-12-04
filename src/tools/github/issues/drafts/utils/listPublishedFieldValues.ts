import { isArray, isNumber, isString } from "@auaust/toolkit";

import type { FieldValue } from "#tools/github/issues/drafts/types/FieldValue.ts";
import type { Publication } from "#tools/github/issues/drafts/types/Publication.ts";
import type { PublishedDraft } from "#tools/github/issues/drafts/types/PublishedDraft.ts";

function readFieldValue(value: unknown): FieldValue {
  if (isString(value) || isNumber(value)) {
    return value;
  }

  return isArray(value) ? value.filter(isString) : undefined;
}

export function listPublishedFieldValues(
  { context }: Publication,
  { manifest, target }: PublishedDraft,
  drafting: boolean,
) {
  const fields = (
    target.types.find(({ name }) => {
      return name === manifest.type;
    })?.fields ?? []
  );

  const option = context.contractNames.options.drafting;

  return fields.map((field) => {
    const value = readFieldValue(manifest[field.name]);

    if (field.name !== context.contractNames.fields.blockers) {
      return { field, value };
    }

    const kept = (isArray(value) ? value : []).filter((name) => {
      return name !== option;
    });

    return { field, value: drafting ? [...kept, option] : kept };
  });
}
