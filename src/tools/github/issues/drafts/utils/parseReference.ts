import { parseStem, type WorkReference } from "#foundation/references";

export function parseReference(text: string): WorkReference | undefined {
  const issue = /^#(\d+)$/.exec(text)?.[1];

  if (issue !== undefined) {
    return {
      kind: "issue",
      repository: undefined,
      number: Number(issue),
    };
  }

  const inner = /^#\{([^{}\s]+)\}$/.exec(text)?.[1];

  const parsed = inner === undefined ? undefined : parseStem(inner);

  return parsed?.kind === "issue" && parsed.repository === undefined
    ? undefined
    : parsed;
}
