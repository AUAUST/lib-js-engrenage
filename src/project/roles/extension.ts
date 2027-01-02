import { definitionSlots } from "#batiment/definitions/constants";
import { rolePresetEntry } from "#project/roles/constants";
import type { Extension } from "#project/config";

const codeEnvironments = ["src", "tests", "scripts", "tooling"];
const typescript = ["typescript"];

/**
 * Owns the `roles` slot, batiment's `roleDefinitions` slot it is adapted onto and
 * the role contract, and contributes the generic role presets, each a default
 * role of the environment kinds it lists, for TypeScript except `documents`.
 */
export default {
  name: "project/roles",
  owns: {
    slots: {
      roles: { entry: rolePresetEntry },
      roleDefinitions: definitionSlots.roleDefinitions,
    },
    keys: {
      "roles.contract": {
        scope: "project",
        async load() {
          const {
            roleContractSection,
          } = await import("#project/roles/config/sections/roleContractSection.ts");

          return roleContractSection;
        },
      },
    },
  },
  contributes: {
    roles: [
      {
        name: "index",
        async load() {
          const { index } = await import("#project/roles/presets/index.ts");

          return index;
        },
        environments: codeEnvironments,
        languages: typescript,
      },
      {
        name: "constants",
        async load() {
          const {
            constants,
          } = await import("#project/roles/presets/constants.ts");

          return constants;
        },
        environments: codeEnvironments,
        languages: typescript,
      },
      {
        name: "declarations",
        async load() {
          const {
            declarations,
          } = await import("#project/roles/presets/declarations.ts");

          return declarations;
        },
        environments: codeEnvironments,
        languages: typescript,
      },
      {
        name: "documents",
        async load() {
          const {
            documents,
          } = await import("#project/roles/presets/documents.ts");

          return documents;
        },
        environments: ["reference"],
      },
      {
        name: "types",
        async load() {
          const { types } = await import("#project/roles/presets/types.ts");

          return types;
        },
        environments: codeEnvironments,
        languages: typescript,
      },
      {
        name: "utils",
        async load() {
          const { utils } = await import("#project/roles/presets/utils.ts");

          return utils;
        },
        environments: ["src", "scripts", "tooling"],
        languages: typescript,
      },
      {
        name: "errors",
        async load() {
          const { errors } = await import("#project/roles/presets/errors.ts");

          return errors;
        },
        environments: codeEnvironments,
        languages: typescript,
      },
      {
        name: "enums",
        async load() {
          const { enums } = await import("#project/roles/presets/enums.ts");

          return enums;
        },
        environments: codeEnvironments,
        languages: typescript,
      },
      {
        name: "ports",
        async load() {
          const { ports } = await import("#project/roles/presets/ports.ts");

          return ports;
        },
        environments: codeEnvironments,
        languages: typescript,
      },
      {
        name: "adapters",
        async load() {
          const {
            adapters,
          } = await import("#project/roles/presets/adapters.ts");

          return adapters;
        },
        environments: codeEnvironments,
        languages: typescript,
      },
      {
        name: "operations",
        async load() {
          const {
            operations,
          } = await import("#project/roles/presets/operations.ts");

          return operations;
        },
        environments: codeEnvironments,
        languages: typescript,
      },
      {
        name: "factories",
        async load() {
          const {
            factories,
          } = await import("#project/roles/presets/factories.ts");

          return factories;
        },
        environments: codeEnvironments,
        languages: typescript,
      },
      {
        name: "services",
        async load() {
          const {
            services,
          } = await import("#project/roles/presets/services.ts");

          return services;
        },
        environments: codeEnvironments,
        languages: typescript,
      },
      {
        name: "testfixtures",
        async load() {
          const {
            testfixtures,
          } = await import("#project/roles/presets/testfixtures.ts");

          return testfixtures;
        },
        environments: ["tests"],
        languages: typescript,
      },
      {
        name: "testdoubles",
        async load() {
          const {
            testdoubles,
          } = await import("#project/roles/presets/testdoubles.ts");

          return testdoubles;
        },
        environments: ["tests"],
        languages: typescript,
      },
      {
        name: "testhelpers",
        async load() {
          const {
            testhelpers,
          } = await import("#project/roles/presets/testhelpers.ts");

          return testhelpers;
        },
        environments: ["tests"],
        languages: typescript,
      },
      {
        name: "testsetup",
        async load() {
          const {
            testsetup,
          } = await import("#project/roles/presets/testsetup.ts");

          return testsetup;
        },
        environments: ["tests"],
        languages: typescript,
      },
      {
        name: "entrypoint",
        async load() {
          const {
            entrypoint,
          } = await import("#project/roles/presets/entrypoint.ts");

          return entrypoint;
        },
        environments: ["src"],
        languages: typescript,
        traits: ["published"],
      },
      {
        name: "evaluated",
        async load() {
          const {
            evaluated,
          } = await import("#project/roles/presets/evaluated.ts");

          return evaluated;
        },
        environments: ["src", "tooling"],
        languages: typescript,
      },
    ],
  },
} satisfies Extension;
