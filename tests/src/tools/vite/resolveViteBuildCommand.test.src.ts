import { describe, expect, test } from "vitest";

import { loadConfig } from "#project/config/services/loadConfig.ts";
import { resolvePackageScripts } from "#project/package/operations/resolvePackageScripts.ts";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createWorkspaceProject } from "#tests/helpers/createWorkspaceProject.ts";

const viteConfig = "export default {};";

async function resolveBuild(
  files: Record<string, string>,
  tools: Record<string, string> = {},
) {
  const project = createWorkspaceProject({
    "package.json": JSON.stringify({
      name: "project",
      type: "module",
      devDependencies: { vite: "*", ...tools },
    }),
    ...files,
  });

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  const scripts = await resolvePackageScripts(config, ["build"]);

  return scripts.get("build");
}

describe("resolveViteBuildCommand", () => {
  test("builds a project with a Vite config file at its root", async () => {
    expect(await resolveBuild({ "vite.config.ts": viteConfig })).toBe(
      "engrenage vite build",
    );
  });

  test("gives no `build` where only a workspace has a Vite config file", async () => {
    expect(
      await resolveBuild({ "theme/vite.config.ts": viteConfig }),
    ).toBeUndefined();
  });

  test("leaves the build to tsdown where both are installed", async () => {
    expect(
      await resolveBuild({ "vite.config.ts": viteConfig }, { tsdown: "*" }),
    ).toBe("engrenage tsdown");
  });
});
