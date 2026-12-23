import { textReferenceSource } from "#foundation/references/constants";
import {
  chainSeparator,
  partSeparator,
} from "#metalbrain/planning/issues/contract/constants";

const chainPattern = new RegExp(
  String.raw`^(?:${textReferenceSource})(?:${RegExp.escape(chainSeparator)}(?:${textReferenceSource}))*(?:${RegExp.escape(partSeparator)}|[ \t]*(?:\n|$))`,
);

export function stripHeaderChain(body: string): string {
  return body.trim().replace(chainPattern, "").trim();
}
