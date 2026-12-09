// @barrel ports
export type * from "#tools/vscode/ports";
// @end

// @barrel setup
export { createVscodeExtensionsStep } from "#tools/vscode/setup/createVscodeExtensionsStep.ts";
export { createVscodeSettingsStep } from "#tools/vscode/setup/createVscodeSettingsStep.ts";
export { syncVscodeFiles } from "#tools/vscode/setup/syncVscodeFiles.ts";
// @end

// @barrel config/sections
export { vscodeSection } from "#tools/vscode/config/sections/vscodeSection.ts";
// @end

// @barrel config/schemas
export { vscodeSchema } from "#tools/vscode/config/schemas/vscodeSchema.ts";
// @end

// @barrel types
export type * from "#tools/vscode/types";
// @end
