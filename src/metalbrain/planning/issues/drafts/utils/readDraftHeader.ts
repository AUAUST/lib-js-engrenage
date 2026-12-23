import { splitBodySections } from "#metalbrain/planning/issues/drafts/utils/splitBodySections.ts";

export function readDraftHeader(body: string): string | undefined {
  const [preamble] = splitBodySections(body);

  const header = preamble?.name === undefined
    ? preamble?.lines.join("\n").trim()
    : undefined;

  return header === "" ? undefined : header;
}
