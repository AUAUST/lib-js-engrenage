import { isPlainObject } from "@auaust/toolkit";
import { includes } from "@auaust/toolkit/array";
import { getOwn, values } from "@auaust/toolkit/object";

import { replaced } from "#foundation/options/constants";
import { getMemberMerge } from "#foundation/options/utils/getMemberMerge.ts";
import { takeObjects } from "#foundation/options/utils/takeObjects.ts";
import type {
  LayerMerge,
  SourcedValue,
  ValueOrigin,
} from "#foundation/options/types";

const undeclared: ValueOrigin = { layer: "declaration" };

function sets(value: unknown): boolean {
  if (!isPlainObject(value)) {
    return value !== undefined;
  }

  const children = values(value);

  return children.length === 0 || children.some(sets);
}

function holds(items: unknown, item: string): boolean {
  return items === item || (Array.isArray(items) && includes(items, item));
}

function traceItem(layers: readonly SourcedValue[], item: string): ValueOrigin {
  for (const { value, origin } of layers) {
    if (value === true) {
      continue;
    }

    if (!isPlainObject(value)) {
      return holds(value, item) ? origin : undeclared;
    }

    if (holds(value.prepend, item) || holds(value.append, item)) {
      return origin;
    }
  }

  return undeclared;
}

function traceList(
  layers: readonly SourcedValue[],
  [field]: readonly string[],
): ValueOrigin {
  const setting = layers.find(({ value }) => {
    return field !== undefined && isPlainObject(value)
      ? getOwn(value, field) !== undefined
      : value !== true;
  });

  return setting?.origin ?? layers[0]?.origin ?? undeclared;
}

/**
 * The highest of `layers` setting the value at `path`, one of its ancestors or
 * a value under it; with `item`, the one placing it in the list at `path`.
 */
export function traceOrigin(
  merge: LayerMerge,
  layers: readonly SourcedValue[],
  path: readonly string[],
  item?: string,
): ValueOrigin {
  if (merge.kind === "reference") {
    return traceOrigin(merge.target(), layers, path, item);
  }

  const set = layers.filter(({ value }) => value !== undefined);

  if (merge.kind === "list") {
    return item === undefined ? traceList(set, path) : traceItem(set, item);
  }

  const [highest] = set;

  if (highest === undefined) {
    return undeclared;
  }

  if (merge.kind === "replace" || !isPlainObject(highest.value)) {
    return highest.origin;
  }

  const objects = takeObjects(set, ({ value }) => value);
  const [head, ...rest] = path;

  if (head === undefined) {
    const setting = set.slice(0, objects.length).find(({ value }) => {
      return sets(value);
    });

    return setting?.origin ?? undeclared;
  }

  return traceOrigin(
    getMemberMerge(merge, head) ?? replaced,
    set.slice(0, objects.length).map(({ value, origin }) => {
      return {
        value: isPlainObject(value) ? getOwn(value, head) : undefined,
        origin,
      };
    }),
    rest,
    item,
  );
}
