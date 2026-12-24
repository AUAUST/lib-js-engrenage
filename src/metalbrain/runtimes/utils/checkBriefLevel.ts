import { findBriefLevel, thoroughnessLevels } from "#metalbrain/hooks";

/**
 * What a brief naming no known thoroughness level must add, or `undefined`
 * when it names one.
 */
export function checkBriefLevel(brief: string): string | undefined {
  return findBriefLevel(brief) === undefined
    ? `add a \`Thoroughness: <level>\` line to the brief, after its other \`<Name>:\` lines, naming one of: ${thoroughnessLevels.join(", ")}`
    : undefined;
}
