import { isPlainObject } from "@auaust/toolkit";
import { entries, getOwn, record } from "@auaust/toolkit/object";

import { layered, replaced } from "#foundation/options/constants";
import { getMemberMerge } from "#foundation/options/utils/getMemberMerge.ts";
import type { LayerMerge } from "#foundation/options/types";

/**
 * The validated `value` with each object whose own default lies under it marked,
 * `input` leaving it unset, for its declaration to merge that default at resolve.
 */
export function markLayered(
  merge: LayerMerge,
  value: unknown,
  input: unknown,
): unknown {
  if (merge.kind === "reference") {
    return markLayered(merge.target(), value, input);
  }

  if (
    !isPlainObject(value) ||
    (merge.kind !== "object" && merge.kind !== "record")
  ) {
    return value;
  }

  const members = record(
    entries(value).map(([key, member]) => {
      return [
        key,
        markLayered(
          getMemberMerge(merge, key) ?? replaced,
          member,
          isPlainObject(input) ? getOwn(input, key) : undefined,
        ),
      ] as const;
    }),
  );

  return merge.kind === "object" && merge.defaulted && input === undefined
    ? Object.defineProperty(members, layered, { value: true })
    : members;
}
