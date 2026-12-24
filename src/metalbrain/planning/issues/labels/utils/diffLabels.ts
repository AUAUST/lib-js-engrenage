import { entries, keys } from "@auaust/toolkit/object";

import type { RepositoryLabel } from "#metalbrain/planning/issues/api";
import type {
  DeclaredLabel,
  LabelDiff,
  LabelUpdate,
  NamedLabel,
} from "#metalbrain/planning/issues/labels/types";

export function diffLabels(
  desired: Readonly<Record<string, DeclaredLabel>>,
  existing: readonly Pick<RepositoryLabel, "name" | "description" | "color">[],
): LabelDiff {
  const byName = new Map(
    existing.map((label) => {
      return [label.name.toLowerCase(), label] as const;
    }),
  );

  const create: NamedLabel[] = [];

  const update: LabelUpdate[] = [];

  for (const [name, label] of entries(desired)) {
    const current = byName.get(name.toLowerCase());

    if (current === undefined) {
      create.push({ name, ...label });
    } else if (
      current.name !== name ||
      (current.description ?? "") !== label.description ||
      current.color.toLowerCase() !== label.color.toLowerCase()
    ) {
      update.push({
        name,
        ...label,
        current: current.name,
      });
    }
  }

  const declared = new Set(keys(desired).map((name) => name.toLowerCase()));

  const extra = existing
    .filter(({ name }) => !declared.has(name.toLowerCase()))
    .map(({ name }) => name);

  return {
    create,
    update,
    extra,
  };
}
