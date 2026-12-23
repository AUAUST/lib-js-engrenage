import { repositorySource } from "#foundation/references/constants";
import { externalWritePrefix } from "#metalbrain/planning/issues/contract/constants";

const markerPattern = new RegExp(
  String.raw`^> ${RegExp.escape(externalWritePrefix)} ${repositorySource}:[^\n]*(?:\n+|$)`,
);

export function stripExternalWriteMarker(text: string): string {
  return text.replace(markerPattern, "");
}
