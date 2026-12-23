import { flatMap, isNonEmptyArray, map } from "@auaust/toolkit/array";
import { entries, keys } from "@auaust/toolkit/object";

import { everyName } from "#nexus/extensions/constants";
import { readChoice } from "#nexus/extensions/utils/readChoice.ts";
import type {
  OfferedNames,
  StatedChoice,
  UncheckedName,
} from "#nexus/extensions/types";

function checkName(
  { extension, name, statement }: UncheckedName,
  offered: readonly OfferedNames[],
  contributors: ReadonlySet<string>,
): readonly string[] {
  const covered = extension === everyName ? contributors : new Set([extension]);

  const loaded = offered.filter((entry) => covered.has(entry.extension));

  const names = new Set(flatMap(loaded, (entry) => keys(entry.names)));

  const isComplete = (
    new Set(
      loaded.map((entry) => {
        return entry.extension;
      }),
    ).size === covered.size
  );

  return names.has(name) || !isComplete
    ? []
    : [
        `${statement} names "${name}": no entry has that name; entries: ${[...names].join(", ") || "none"}`,
      ];
}

/**
 * The names the project takes of each of `offered`, in order: a name it does not
 * take unnamed needs a choice naming it.
 *
 * @throws {Error} A choice states a name none of the entries it covers holds;
 * one covering an extension absent from `offered` is not checked.
 */
export function chooseLoadedNames(
  slot: string,
  offered: readonly OfferedNames[],
  {
    choices,
    unchecked,
    contributors,
  }: {
    choices: ReadonlyMap<string, StatedChoice>;
    unchecked: readonly UncheckedName[];
    /**
     * Every extension contributing to `slot`, taken and active or not.
     */
    contributors: ReadonlySet<string>;
  },
): readonly (readonly string[])[] {
  const findings = flatMap(
    unchecked.filter((stated) => stated.slot === slot),
    (stated) => checkName(stated, offered, contributors),
  );

  if (isNonEmptyArray(findings)) {
    throw new Error(`Invalid extension choices:\n${findings.join("\n")}`);
  }

  const shared = choices.get(everyName)?.choice;

  return map(offered, ({ extension, names }) => {
    const own = choices.get(extension)?.choice;

    return flatMap(entries(names), ([name, byDefault]) => {
      const verdict = (
        readChoice(own, slot, [name]) ?? readChoice(shared, slot, [name])
      );

      const taken = verdict === undefined || (verdict.taken && !verdict.named)
        ? byDefault
        : verdict.taken;

      return taken ? [name] : [];
    });
  });
}
