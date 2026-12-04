import { settingsFile } from "#tools/vscode/constants.ts";
import { syncVscodeFiles } from "#tools/vscode/setup/syncVscodeFiles.ts";
import { findIntegrations } from "#tools/vscode/utils/findIntegrations.ts";
import type { Step } from "#project/steps/index.ts";

export function createVscodeSettingsStep(): Step {
  return {
    name: settingsFile,
    message: "Add the VS Code settings of the project tools?",
    async isMissing({ resolve, filesystem }) {
      const { hasDependency } = await resolve("dependencies");

      const vscode = await resolve("vscode");

      return (
        vscode.settings !== false &&
        findIntegrations(hasDependency).length > 0 &&
        !(await filesystem.exists(settingsFile))
      );
    },
    async plan(context) {
      await syncVscodeFiles(context, {
        settings: true,
      });
    },
  };
}
