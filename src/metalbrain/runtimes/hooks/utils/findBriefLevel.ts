import { isThoroughnessLevel } from "#metalbrain/runtimes/hooks/utils/isThoroughnessLevel.ts";
import type { ThoroughnessLevel } from "#metalbrain/runtimes/types/ThoroughnessLevel.ts";

const thoroughnessLine = /^Thoroughness:\s*(?<level>\w+)\s*$/gmv;

const thoroughnessMention = /\bThoroughness:\s*(?<level>\w+)\b/gv;

function findLastLevel(
  brief: string,
  pattern: RegExp,
): ThoroughnessLevel | undefined {
  return Array.from(brief.matchAll(pattern), (match) => {
    return match.groups?.level;
  })
    .filter(isThoroughnessLevel)
    .at(-1);
}

/**
 * The level a brief names: the last known level on a `Thoroughness:` line of its
 * own, otherwise the last one named anywhere.
 */
export function findBriefLevel(brief: string): ThoroughnessLevel | undefined {
  return (
    findLastLevel(brief, thoroughnessLine) ??
    findLastLevel(brief, thoroughnessMention)
  );
}
