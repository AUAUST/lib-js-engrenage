import { externalWritePrefix } from "#tools/github/issues/contract/constants";

const markerPattern = new RegExp(
  String.raw`^> ${RegExp.escape(externalWritePrefix)} [\w.-]+\/[\w.-]+:[^\n]*(?:\n+|$)`,
);

export function stripExternalWriteMarker(text: string): string {
  return text.replace(markerPattern, "");
}
