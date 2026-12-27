import {
  CommandUsageError,
  option,
  type OptionDeclaration,
} from "@auaust/extendo";
import { isInteger, toNumber } from "@auaust/toolkit/number";

function parseTokenCount(value: string): number {
  const count = toNumber(value);

  if (!isInteger(count) || count < 1) {
    throw new CommandUsageError("Expected an integer of 1 or more.");
  }

  return count;
}

export default function (): readonly OptionDeclaration[] {
  return [
    option({
      name: "min-tokens",
      type: "string",
      placeholder: "count",
      description: "the fewest tokens a clone spans (jscpd's default when omitted)",
      parse: parseTokenCount,
    }),
    option({
      name: "no-renamed",
      type: "boolean",
      description: "detect no renamed clones: code differing only in local names, listed as `renamed`",
    }),
    option({
      name: "no-gap",
      type: "boolean",
      description: "keep apart clones of one file pair separated by a few unmatched lines, otherwise merged and listed as `gap`",
    }),
    option({
      name: "no-ast",
      type: "boolean",
      description: "detect no near-miss functions: those of similar syntax trees, listed as `ast`",
    }),
  ];
}
