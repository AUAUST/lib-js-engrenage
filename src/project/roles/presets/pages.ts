import { createRolePreset } from "#batiment/roles";

/**
 * Preset of the `pages` role: modules nested to any depth, with one
 * default export.
 */
export const pages = createRolePreset({
  name: "pages",
  purpose: "Routable pages, discovered by the router.",
  exports: "default",
  nesting: "any",
});
