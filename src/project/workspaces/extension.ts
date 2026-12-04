import type { Extension } from "#project/config/index.ts";

/**
 * Owns the `name`, `workspaces`, `workspaces.options`, `scopes` and
 * `scopes.discovery` config keys.
 */
export default {
  name: "project/workspaces",
  owns: {
    keys: {
      "name": {
        input: "name",
        async load() {
          const {
            nameSection,
          } = await import("#project/workspaces/config/sections/nameSection.ts");

          return nameSection;
        },
      },
      "workspaces": {
        scope: "project",
        async load() {
          const {
            workspacesSection,
          } = await import("#project/workspaces/config/sections/workspacesSection.ts");

          return workspacesSection;
        },
      },
      "workspaces.options": {
        scope: "project",
        input: "workspaces",
        async load() {
          const {
            workspacesOptionsSection,
          } = await import("#project/workspaces/config/sections/workspacesOptionsSection.ts");

          return workspacesOptionsSection;
        },
      },
      "scopes": {
        scope: "project",
        async load() {
          const {
            scopesSection,
          } = await import("#project/workspaces/config/sections/scopesSection.ts");

          return scopesSection;
        },
      },
      "scopes.discovery": {
        scope: "project",
        async load() {
          const {
            discoverySection,
          } = await import("#project/workspaces/config/sections/discoverySection.ts");

          return discoverySection;
        },
      },
    },
  },
} satisfies Extension;
