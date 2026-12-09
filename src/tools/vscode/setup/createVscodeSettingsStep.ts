import { settingsFile } from "#tools/vscode/constants";
import { listIntegrations } from "#tools/vscode/operations/listIntegrations.ts";
import { syncVscodeFiles } from "#tools/vscode/setup/syncVscodeFiles.ts";
import type { Step } from "#project/steps";

export function createVscodeSettingsStep(): Step {
  return {
    name: settingsFile,
    message: "Add the VS Code settings of the project tools?",
    async isMissing(context) {
      const vscode = await context.resolve("vscode");

      const integrations = await listIntegrations(context);

      return (
        vscode.settings !== false &&
        integrations.length > 0 &&
        !(await context.filesystem.exists(settingsFile))
      );
    },
    async plan(context) {
      await syncVscodeFiles(context, {
        settings: true,
      });
    },
  };
}
