import { existsSync } from "node:fs";

import { describe, expect, test } from "vitest";

import { writeAgentFiles } from "#metalbrain/commands";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { loadOwnSource } from "#tests/helpers/loadOwnSource.ts";

const hidden = {
  commit: "",
  pr: "",
  sessionUrl: false,
};

const noAttributionRule = ".claude/rules/no-attribution.md";

const attributionRule = ".claude/rules/attribution.md";

function createProject(
  attribution: string,
  files: Record<string, string> = {},
) {
  return createTemporaryProject({
    ".config/metalbrain.mjs": `export default { preferred: ["claude"]${attribution} };\n`,
    ...files,
  });
}

async function sync(root: string) {
  const source = await loadOwnSource(root);

  await writeAgentFiles(source, { parts: ["instructions", "settings"] });

  return source.filesystem;
}

describe("the attribution option", () => {
  test("false hides attribution in new settings and adds the no-attribution rule", async () => {
    const project = createProject(", attribution: false", {
      [attributionRule]: "<!-- @reference @auaust/engrenage/metalbrain/rules/attribution.md -->\n<!-- @end -->\n",
    });

    await (await sync(project.root)).flush();

    expect(JSON.parse(project.read(".claude/settings.json"))).toMatchObject({
      hooks: {
        PreToolUse: [expect.anything(), expect.anything()],
      },
      attribution: hidden,
    });

    expect(project.read(noAttributionRule)).toContain(
      "<!-- @reference @auaust/engrenage/metalbrain/rules/no-attribution.md -->",
    );

    expect(existsSync(project.resolve(attributionRule))).toBe(false);

    expect((await sync(project.root)).discard()).toEqual([]);

    project.write(
      ".claude/settings.json",
      JSON.stringify({
        model: "opus",
        attribution: { commit: "Custom" },
      }),
    );

    await (await sync(project.root)).flush();

    expect(JSON.parse(project.read(".claude/settings.json"))).toMatchObject({
      model: "opus",
      attribution: hidden,
    });
  });

  test("false leaves settings alone when claudeSettings is false", async () => {
    const project = createProject(
      ", attribution: false, claudeSettings: false",
    );

    await (await sync(project.root)).flush();

    expect(existsSync(project.resolve(".claude/settings.json"))).toBe(false);

    expect(existsSync(project.resolve(noAttributionRule))).toBe(true);
  });

  test("true removes only the hiding value and swaps the rules", async () => {
    const project = createProject(", attribution: true", {
      ".claude/settings.json": JSON.stringify({
        model: "opus",
        attribution: hidden,
      }),
      [noAttributionRule]: "<!-- @reference @auaust/engrenage/metalbrain/rules/no-attribution.md -->\n<!-- @end -->\n",
    });

    await (await sync(project.root)).flush();

    const settings = JSON.parse(project.read(".claude/settings.json"));

    expect(settings).toMatchObject({
      model: "opus",
    });

    expect(settings).not.toHaveProperty("attribution");

    expect(existsSync(project.resolve(noAttributionRule))).toBe(false);

    expect(project.read(attributionRule)).toContain("Attribution");

    const custom = { commit: "Co-Authored-By: Agent", pr: "" };

    project.write(
      ".claude/settings.json",
      JSON.stringify({ attribution: custom }),
    );

    await (await sync(project.root)).flush();

    expect(JSON.parse(project.read(".claude/settings.json"))).toMatchObject({
      attribution: custom,
    });
  });

  test("unset leaves attribution and rule files as they are", async () => {
    const files = {
      ".claude/settings.json": JSON.stringify({
        hooks: {
          PreToolUse: [
            ...["create", "edit", "comment"].map((verb) => {
              return {
                matcher: "Bash",
                hooks: [
                  {
                    type: "command",
                    command: "pnpm --silent engrenage agents claude hook github",
                    if: `Bash(gh issue ${verb} *)`,
                  },
                ],
              };
            }),
            ...["commit", "-c", "-C", "config"].map((start) => {
              return {
                matcher: "Bash",
                hooks: [
                  {
                    type: "command",
                    command: "pnpm --silent engrenage agents claude hook git",
                    if: `Bash(git ${start} *)`,
                  },
                ],
              };
            }),
            {
              matcher: "Agent|Task",
              hooks: [
                {
                  type: "command",
                  command: "pnpm --silent engrenage agents claude hook dispatch",
                },
              ],
            },
            {
              matcher: "SendMessage",
              hooks: [
                {
                  type: "command",
                  command: "pnpm --silent engrenage agents claude hook resume",
                },
              ],
            },
          ],
        },
        permissions: {
          deny: [
            "Bash(git commit --no-verify*)",
            "Bash(git commit -n*)",
            "Bash(LEFTHOOK=0 *)",
            "Bash(LEFTHOOK=false *)",
            "Bash(git config core.hooksPath*)",
            "Bash(git push*)",
          ],
        },
        attribution: hidden,
        subagentPromptCacheTtl: "5m",
      }),
      [noAttributionRule]: "<!-- @reference @auaust/engrenage/metalbrain/rules/no-attribution.md -->\n<!-- @end -->\n",
      [attributionRule]: "Project attribution note.\n",
    };

    const project = createProject("", files);

    const filesystem = await sync(project.root);

    await filesystem.flush();

    expect(JSON.parse(project.read(".claude/settings.json"))).toMatchObject({
      attribution: hidden,
      subagentPromptCacheTtl: "5m",
    });

    expect(project.read(attributionRule)).toBe(files[attributionRule]);

    expect(existsSync(project.resolve(noAttributionRule))).toBe(true);
  });
});
