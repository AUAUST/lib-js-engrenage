import { definitionSlots } from "#batiment/definitions/constants";
import {
  layoutEntry,
  structureInstructions,
} from "#project/structure/constants";
import type { Extension } from "#project/config";

/**
 * Owns the `layouts` slot, batiment's `layoutDefinitions`, and the
 * `structure`, `structure.options`, `structure.context`, `structure.contract`,
 * `aliases`, `aliases.scopes`, `effects`, `entities`, `entities.scopes`,
 * `environmentRoles`, `files`, `importGrants`, `importResolver` and `src.exports`
 * config keys. Contributes the structure section and rule, the agents-only
 * `batiment map --check` gate step, structure lint, the configured effect doc
 * tags, and the `commands`, `programs` and `mirror` layouts.
 */
export default {
  name: "@auaust/batiment",
  owns: {
    slots: {
      layouts: { entry: layoutEntry, kind: "bucket" },
      layoutDefinitions: definitionSlots.layoutDefinitions,
    },
    keys: {
      "structure": {
        async load() {
          const {
            structureSection,
          } = await import("#project/structure/config/sections/structureSection.ts");

          return structureSection;
        },
      },
      "structure.options": {
        scope: "inherited",
        input: "structure",
        async load() {
          const {
            structureOptionsSection,
          } = await import("#project/structure/config/sections/structureOptionsSection.ts");

          return structureOptionsSection;
        },
      },
      "structure.context": {
        scope: "project",
        async load() {
          const {
            contextSection,
          } = await import("#project/structure/config/sections/contextSection.ts");

          return contextSection;
        },
      },
      "structure.contract": {
        scope: "project",
        async load() {
          const {
            structureContractSection,
          } = await import("#project/structure/config/sections/structureContractSection.ts");

          return structureContractSection;
        },
      },
      "aliases": {
        scope: "inherited",
        input: "aliases",
        async load() {
          const {
            aliasesSection,
          } = await import("#project/structure/config/sections/aliasesSection.ts");

          return aliasesSection;
        },
      },
      "aliases.scopes": {
        scope: "project",
        input: "aliases",
        async load() {
          const {
            aliasScopesSection,
          } = await import("#project/structure/config/sections/aliasScopesSection.ts");

          return aliasScopesSection;
        },
      },
      "effects": {
        async load() {
          const {
            effectsSection,
          } = await import("#project/structure/config/sections/effectsSection.ts");

          return effectsSection;
        },
      },
      "entities": {
        scope: "project",
        async load() {
          const {
            entitiesSection,
          } = await import("#project/structure/config/sections/entitiesSection.ts");

          return entitiesSection;
        },
      },
      "entities.scopes": {
        scope: "project",
        async load() {
          const {
            entityScopesSection,
          } = await import("#project/structure/config/sections/entityScopesSection.ts");

          return entityScopesSection;
        },
      },
      "environmentRoles": {
        async load() {
          const {
            environmentRolesSection,
          } = await import("#project/structure/config/sections/environmentRolesSection.ts");

          return environmentRolesSection;
        },
      },
      "files": {
        scope: "project",
        async load() {
          const {
            filesSection,
          } = await import("#project/structure/config/sections/filesSection.ts");

          return filesSection;
        },
      },
      "importGrants": {
        scope: "project",
        async load() {
          const {
            importGrantsSection,
          } = await import("#project/structure/config/sections/importGrantsSection.ts");

          return importGrantsSection;
        },
      },
      "importResolver": {
        scope: "project",
        async load() {
          const {
            importResolverSection,
          } = await import("#project/structure/config/sections/importResolverSection.ts");

          return importResolverSection;
        },
      },
      "src.exports": {
        async load() {
          const {
            sourceExportsSection,
          } = await import("#project/structure/config/sections/sourceExportsSection.ts");

          return sourceExportsSection;
        },
      },
    },
  },
  contributes: {
    "eslint.packs": [
      {
        ruleFiles: {
          "batiment/import-effect-hints": {
            files: ["files.code"],
          },
          "batiment/import-effects": {
            files: ["files.code"],
          },
          "batiment/module-state": {
            files: ["files.code"],
          },
          "batiment/no-misplaced-tests": {
            files: ["files.test"],
            ignores: ["files.tests"],
          },
          "batiment/readonly-constants": {
            files: ["files.code"],
          },
        },
        async load() {
          const {
            createStructureLint,
          } = await import("#project/structure/operations/createStructureLint.ts");

          return createStructureLint;
        },
      },
    ],
    "docs.tags": [
      {
        name: "effects",
        async load() {
          const {
            listConfiguredEffectTags,
          } = await import("#project/structure/operations/listConfiguredEffectTags.ts");

          return listConfiguredEffectTags;
        },
      },
    ],
    "layouts": [
      {
        name: "commands",
        async load() {
          const {
            commands,
          } = await import("#project/structure/presets/commands.ts");

          return commands;
        },
      },
      {
        name: "programs",
        async load() {
          const {
            programs,
          } = await import("#project/structure/presets/programs.ts");

          return programs;
        },
      },
      {
        name: "mirror",
        async load() {
          const {
            mirror,
          } = await import("#project/structure/presets/mirror.ts");

          return mirror;
        },
      },
    ],
    "agents.instructions": structureInstructions,
    "gate.steps": [
      {
        name: "batiment map --check",
        stage: "checks",
        audience: "agents",
        async load() {
          const {
            runStructureCheck,
          } = await import("#project/structure/operations/runStructureCheck.ts");

          return runStructureCheck;
        },
        check: {
          async load() {
            const {
              runStructureCheck,
            } = await import("#project/structure/operations/runStructureCheck.ts");

            return runStructureCheck;
          },
        },
        selects: {
          async load() {
            const {
              selectEnvironmentFiles,
            } = await import("#project/structure/operations/selectEnvironmentFiles.ts");

            return selectEnvironmentFiles;
          },
        },
      },
    ],
  },
} satisfies Extension;
