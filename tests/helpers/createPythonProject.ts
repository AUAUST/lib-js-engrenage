import { loadConfig } from "#project/config/services/loadConfig.ts";
import { runSync } from "#project/sync";
import { createTestReporter } from "#tests/doubles/createTestReporter.ts";
import { createGitRepository } from "#tests/helpers/createGitRepository.ts";
import { hostMetalbrain } from "#tests/helpers/hostMetalbrain.ts";

/**
 * Creates a Git repository whose `python` foreign environment spans `dirs`,
 * selecting Python only when `python` is true, with `settings` as extra top-level
 * config entries and `files` beside the package, then runs the `tool` sync
 * target, with the blocks, agents and VS Code ones, when Python is selected.
 */
export async function createPythonProject({
  python,
  dirs,
  tool,
  settings,
  files,
}: {
  python: boolean;
  dirs: readonly string[];
  tool: string;
  settings: string;
  files: Record<string, string>;
}) {
  const { project, git } = await createGitRepository(
    {
      "package.json": '{ "name": "project", "type": "module" }',
      ".gitignore": "node_modules\n\n# @ignore project\n# @end\n",
      ".vscode/settings.json": "{}\n",
      ".vscode/extensions.json": "{}\n",
      "engrenage.config.ts": `export default {
  preset: "library",
  agents: { preferred: ["claude"] },
  ${settings},
  environments: { python: { preset: "foreign", languages: ${JSON.stringify(python ? ["python"] : [])}, dirs: ${JSON.stringify(dirs)} } },
};\n`,
      "src/index.ts": "export const one = 1;\n",
      ...files,
    },
    [],
  );

  hostMetalbrain(project);

  const config = await loadConfig(project.root, {
    reporter: createTestReporter(),
  });

  await runSync(config, {
    names: python
      ? ["blocks", "agents", tool, "vscode"]
      : ["blocks", "agents", "vscode"],
  });

  await config.context.filesystem.flush();

  return {
    project,
    git,
    config,
  };
}
