import {
  externalWriteNotice,
  externalWritePrefix,
} from "#metalbrain/planning/issues/contract/constants";

export function renderExternalWriteMarker(repository: string): string {
  return `> ${externalWritePrefix} ${repository}: ${externalWriteNotice}`;
}
