import { extensionsFile } from "#tools/vscode/constants";
import { listIntegrations } from "#tools/vscode/operations/listIntegrations.ts";
import { syncVscodeFiles } from "#tools/vscode/setup/syncVscodeFiles.ts";
import type { Step } from "#project/steps";

export function createVscodeExtensionsStep(): Step {
  return {
    name: extensionsFile,
    message: "Recommend the VS Code extensions of the project tools?",
    async isMissing(context) {
      const vscode = await context.resolve("vscode");

      const integrations = await listIntegrations(context);

      return (
        vscode.extensions !== false &&
        integrations.length > 0 &&
        !(await context.filesystem.exists(extensionsFile))
      );
    },
    async plan(context) {
      await syncVscodeFiles(context, {
        extensions: true,
      });
    },
  };
}
