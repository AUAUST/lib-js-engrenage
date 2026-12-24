import { describe, expect, test } from "vitest";

import { createFragmentSources } from "#metalbrain/facts";
import { createInstructionRegistry } from "#metalbrain/instructions/operations/createInstructionRegistry.ts";
import { getRegisteredTemplates } from "#metalbrain/instructions/operations/getRegisteredTemplates.ts";
import { planningInstructions } from "#metalbrain/planning/constants";
import { structureInstructions } from "#project/structure/constants";
import { engrenageInstructions } from "#tools/metalbrain/constants";
import { resolveMetalbrainPackage } from "#tools/metalbrain/operations/resolveMetalbrainPackage.ts";

const metalbrain = resolveMetalbrainPackage();

async function listTemplates(kind: "section" | "rule" | "skill") {
  const instructions = await createInstructionRegistry({
    facts: {
      wordCaps: {
        mode: "warn",
        compass: 1,
        context: 1,
        doneWhen: 1,
        comment: 1,
        backlogEntry: 1,
        logEntry: 1,
      },
      outputLimit: 1,
      codeFiles: undefined,
      owners: [],
      fragments: createFragmentSources(metalbrain, []),
    },
    contributions: [
      ...planningInstructions,
      ...structureInstructions,
      ...engrenageInstructions,
    ].map((entry) => {
      return { entry, origin: metalbrain.root };
    }),
  });

  return getRegisteredTemplates(kind, { instructions });
}

describe("getRegisteredTemplates", () => {
  test.each(["section", "rule", "skill"] as const)(
    "%s fragments write engrenage commands in their runnable pnpm form",
    async (kind) => {
      const templates = await listTemplates(kind);

      const bare = templates.flatMap(({ name, body }) => {
        return [...body.matchAll(/(?<!pnpm )`engrenage [a-z]/gu)].map(
          (match) => {
            return `${name}: ${match[0]}`;
          },
        );
      });

      expect(templates.length).toBeGreaterThan(0);
      expect(bare).toEqual([]);
    },
  );
});
