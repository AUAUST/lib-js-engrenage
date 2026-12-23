import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `documents` role: any Markdown file.
 */
export const documents = createRolePreset({
  name: "documents",
  purpose: "Markdown documents of the domain's subject.",
  file: ["*.md"],
});
