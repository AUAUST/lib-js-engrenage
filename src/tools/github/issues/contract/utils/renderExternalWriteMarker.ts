import {
  externalWriteNotice,
  externalWritePrefix,
} from "#tools/github/issues/contract/constants.ts";

export function renderExternalWriteMarker(repository: string): string {
  return `> ${externalWritePrefix} ${repository}: ${externalWriteNotice}`;
}
