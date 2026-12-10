import { CommandUsageError, option, type OptionDeclaration } from "#nexus/cli";

function parseTokenCount(value: string): number {
  const count = Number(value);

  if (!Number.isInteger(count) || count < 1) {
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
  ];
}
