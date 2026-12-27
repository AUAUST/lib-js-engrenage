import { describe, expect, test } from "vitest";

import { join, some } from "@auaust/toolkit/array";
import { endsWith, includes, split } from "@auaust/toolkit/string";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTemporaryProject } from "#tests/helpers/createTemporaryProject.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";

describe("attributes directive", () => {
  test("fills the block from resource flags and keeps the lines after it", async () => {
    const project = hostMetalbrain(
      createTemporaryProject({
        "engrenage.config.ts": 'export default { agents: { preferred: ["claude"] } };\n',
        "package.json": '{ "type": "module" }',
        ".gitattributes": join(
          [
            "# @attributes",
            "stale merge=union",
            "# @end",
            "",
            "*.png binary",
            "",
          ],
          "\n",
        ),
      }),
    );

    const config = await loadConfig(project.root);

    await runSync(config, { names: ["blocks"] });

    await config.context.filesystem.flush();

    const content = project.read(".gitattributes");

    const lines = split(content, "\n");

    expect(lines).toContain("/pnpm-lock.yaml linguist-generated -diff");
    expect(lines).toContain("/.ai/friction.yml merge=union");
    expect(lines).toContain("/.ai/backlog/*.yml merge=union");
    expect(lines).not.toContain("stale merge=union");

    expect(endsWith(content, "# @end\n\n*.png binary\n")).toBe(true);
  });

  test("expands a brace glob into one line per alternative", async () => {
    const project = createTemporaryProject({
      "engrenage.config.ts": 'export default { src: { generated: "types/{a,b{c,d}}.ts" } };\n',
      "package.json": '{ "type": "module" }',
      ".gitattributes": "# @attributes\n# @end\n",
    });

    const config = await loadConfig(project.root);

    await runSync(config, { names: ["blocks"] });

    await config.context.filesystem.flush();

    const lines = split(project.read(".gitattributes"), "\n");

    expect(lines).toContain("/src/types/a.ts linguist-generated");
    expect(lines).toContain("/src/types/bc.ts linguist-generated");
    expect(lines).toContain("/src/types/bd.ts linguist-generated");
    expect(some(lines, (line) => includes(line, "{"))).toBe(false);
  });
});
