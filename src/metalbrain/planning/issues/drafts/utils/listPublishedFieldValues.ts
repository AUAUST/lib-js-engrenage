import { isArray, isNumber, isString } from "@auaust/toolkit";

import { listTypeFields } from "#metalbrain/planning/issues/drafts/utils/listTypeFields.ts";
import type {
  FieldValue,
  Publication,
  PublishedDraft,
} from "#metalbrain/planning/issues/drafts/types";

// @debt a text field holding `#{…}` publishes it as written, unchecked, where titles, bodies, gists and `resplit` reasons render theirs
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
  const fields = listTypeFields(target, manifest.type);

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
