import { extensionsFile } from "#tools/vscode/constants.ts";
import { syncVscodeFiles } from "#tools/vscode/setup/syncVscodeFiles.ts";
import { findIntegrations } from "#tools/vscode/utils/findIntegrations.ts";
import type { Step } from "#project/steps/index.ts";

export function createVscodeExtensionsStep(): Step {
  return {
    name: extensionsFile,
    message: "Recommend the VS Code extensions of the project tools?",
    async isMissing({ resolve, filesystem }) {
      const { hasDependency } = await resolve("dependencies");

      const vscode = await resolve("vscode");

      return (
        vscode.extensions !== false &&
        findIntegrations(hasDependency).length > 0 &&
        !(await filesystem.exists(extensionsFile))
      );
    },
    async plan(context) {
      await syncVscodeFiles(context, {
        extensions: true,
      });
    },
  };
}
