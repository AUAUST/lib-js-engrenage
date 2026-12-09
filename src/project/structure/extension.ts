import { layoutEntry, projectMapRule } from "#project/structure/constants";
import type { Extension } from "#project/config";

/**
 * Owns the `layouts` slot and the `structure`, `structure.options`,
 * `structure.context`, `aliases`, `aliases.scopes`, `effects`, `entities`,
 * `environmentRoles`, `files`, `importGrants`, `importResolver` and `src.exports`
 * config keys. Contributes the project map and environment map agent fillers, the
 * project map rule files, the `batiment map --check` gate step run for agents
 * only, the effect doc tags over the configured levels, and the `commands`,
 * `programs` and `mirror` layouts.
 */
export default {
  name: "project/structure",
  owns: {
    slots: {
      layouts: { entry: layoutEntry, cardinality: "one" },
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
    "agents.fillers": [
      {
        name: "project-map",
        async load() {
          const {
            fillProjectMap,
          } = await import("#project/structure/operations/fillProjectMap.ts");

          return fillProjectMap;
        },
      },
      {
        name: "environment-map",
        async load() {
          const {
            fillEnvironmentMap,
          } = await import("#project/structure/operations/fillEnvironmentMap.ts");

          return fillEnvironmentMap;
        },
      },
      {
        name: "foreign-map",
        async load() {
          const {
            fillForeignMap,
          } = await import("#project/structure/operations/fillForeignMap.ts");

          return fillForeignMap;
        },
      },
    ],
    "agents.rules": [
      {
        name: projectMapRule,
        async load() {
          const {
            generateProjectMapRules,
          } = await import("#project/structure/operations/generateProjectMapRules.ts");

          return generateProjectMapRules;
        },
      },
    ],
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
      },
    ],
  },
} satisfies Extension;
