import { expect, test } from "vitest";

import { entries, keys, record } from "@auaust/toolkit/object";

import { loadConfig } from "#project/config/operations/loadConfig.ts";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { checkChangesets } from "#tools/changesets/operations/checkChangesets.ts";

const steps = [
  "  Migrate:",
  "  1. Delete `tsconfig.src.json`",
  "  2. Delete `tsconfig.tests.json`",
  "  3. Move each `paths` entry to `tsconfig.json`",
  "  4. Rename `src/env.d.ts` to `src/types.d.ts`",
  "  5. Remove `@types/node` from the dependencies",
];

const changesets = {
  "verb.md": ["- Add a gate step", "- Generate the changelog"],
  "joined.md": ["- Add a gate step and a sync target"],
  "steps.md": ["- Change the tsconfig layout", ...steps],
  "noted.md": [
    "- Fix the sync target",
    "  Migrate: delete `.engrenage/old.json`",
  ],
  "notes.md": [
    "- Fix the sync target",
    "  Migrate: delete `a.json`",
    "  Migrate: delete `b.json`",
  ],
  "words.md": ["- Fix the sync target", `  Migrate: ${"word ".repeat(51)}`],
  "prose.md": ["Fixes the sync target", "- Fix the sync target"],
  "unmarked.md": ["- Remove the old entry"],
  "marked.md": ["- Remove! the old entry"],
} satisfies Record<string, string[]>;

const bumps: Partial<Record<string, string>> = {
  "unmarked.md": "minor",
  "notes.md": "patch",
};

const outsideFormat = "Text outside the changeset format, which holds only `- <Verb>[!] <change>` lines, each with an optional indented `Migrate:` note";

test("fails each changeset breaking the changeset format, naming its file, line and problem", async () => {
  const project = createTemporaryProject({
    "node_modules/@changesets/cli/package.json": '{ "name": "@changesets/cli", "version": "3.0.0" }',
    "package.json": JSON.stringify({
      name: "project",
      version: "0.4.0",
      type: "module",
      devDependencies: { "@changesets/cli": "*" },
    }),
    "engrenage.config.ts": "export default {};",
    ".changeset/README.md": "# Changesets\n",
    ...record(
      entries(changesets).map(([name, lines]) => {
        return [
          `.changeset/${name}`,
          `---\n"project": ${bumps[name] ?? "patch"}\n---\n\n${lines.join("\n")}\n`,
        ];
      }),
    ),
  });

  const config = await loadConfig(project.root);

  const results = record(
    await Promise.all(
      keys(changesets).map(async (name) => {
        const { output } = await checkChangesets(config, {
          files: [`.changeset/${name}`, ".changeset/README.md"],
          removed: [],
        });

        return [name, output] as const;
      }),
    ),
  );

  expect(results).toEqual({
    "verb.md": ".changeset/verb.md: `Generate` is no changelog verb: Add, Change, Deprecate, Remove, Fix, Secure (line 6)",
    "joined.md": "",
    "steps.md": "",
    "noted.md": "",
    "notes.md": ".changeset/notes.md: A change line holds a second Migrate: note (line 7)",
    "words.md": ".changeset/words.md: A Migrate: note holds 51 words, over the 50-word cap (line 6)",
    "prose.md": `.changeset/prose.md: ${outsideFormat} (line 5)`,
    "unmarked.md": ".changeset/unmarked.md: It bumps project 0.4.0 to `minor`, its breaking level, with no `<Verb>!` line",
    "marked.md": ".changeset/marked.md: It holds a `<Verb>!` line but bumps no package to its breaking level: `minor` below `1.0.0`, `major` from it",
  });

  const { ok, output } = await checkChangesets(config);

  expect(ok).toBe(false);

  expect(output.split("\n").map((line) => line.split(":")[0])).toEqual([
    ".changeset/marked.md",
    ".changeset/notes.md",
    ".changeset/prose.md",
    ".changeset/unmarked.md",
    ".changeset/verb.md",
    ".changeset/words.md",
  ]);
});
