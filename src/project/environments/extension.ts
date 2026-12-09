import {
  builtinEnvironmentPresets,
  builtinLanguageExtension,
  builtinNamespaceKinds,
  environmentEntry,
  environmentPresetEntry,
  javascriptComments,
  namespaceKindEntry,
} from "#project/environments/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Owns the `namespaceKinds`, `environmentPresets` and `environments` slots, the
 * config keys of each built-in environment and its options, `namespaceKinds`,
 * `namespaceKinds.overrides`, `environmentPresets`, `environments`,
 * `environments.claims`, `environments.languages`, `environments.execution`,
 * `environments.tsconfig`, `environments.globals`, `define` and `runtime`,
 * the uncommitted coverage directory, the unlinted static directories and the
 * unformatted, unlinted namespaces of other toolchains' projects. Contributes
 * the `src`, `tests`, `bin`, `scripts`, `tooling`, `data`, `static` and
 * `reference` namespace kinds and environment presets, one environment of each,
 * named after it, the `shipped` namespace kind, and the `foreign` namespace kind
 * and language-neutral environment preset of another toolchain's project, each
 * registration of which places a namespace; its batiment language extension
 * contributes the `javascript` and `json` languages, and it contributes
 * JavaScript's comment syntax.
 */
export default {
  name: "project/environments",
  batiment: builtinLanguageExtension,
  owns: {
    slots: {
      namespaceKinds: { entry: namespaceKindEntry },
      environmentPresets: { entry: environmentPresetEntry },
      environments: { entry: environmentEntry },
    },
    keys: {
      "namespaceKinds": {
        async load() {
          const {
            namespaceKindsSection,
          } = await import("#project/environments/config/sections/namespaceKindsSection.ts");

          return namespaceKindsSection;
        },
      },
      "namespaceKinds.overrides": {
        scope: "project",
        input: "namespaceKinds",
        async load() {
          const {
            namespaceKindOverridesSection,
          } = await import("#project/environments/config/sections/namespaceKindOverridesSection.ts");

          return namespaceKindOverridesSection;
        },
      },
      "environmentPresets": {
        async load() {
          const {
            environmentPresetsSection,
          } = await import("#project/environments/config/sections/environmentPresetsSection.ts");

          return environmentPresetsSection;
        },
      },
      "environments": {
        input: "environments",
        async load() {
          const {
            environmentsSection,
          } = await import("#project/environments/config/sections/environmentsSection.ts");

          return environmentsSection;
        },
      },
      "environments.tsconfig": {
        input: "environments",
        async load() {
          const {
            environmentTsconfigsSection,
          } = await import("#project/environments/config/sections/environmentTsconfigsSection.ts");

          return environmentTsconfigsSection;
        },
      },
      "environments.languages": {
        scope: "project",
        async load() {
          const {
            environmentLanguagesSection,
          } = await import("#project/environments/config/sections/environmentLanguagesSection.ts");

          return environmentLanguagesSection;
        },
      },
      "environments.execution": {
        async load() {
          const {
            executionSection,
          } = await import("#project/environments/config/sections/executionSection.ts");

          return executionSection;
        },
      },
      "environments.globals": {
        async load() {
          const {
            environmentGlobalsSection,
          } = await import("#project/environments/config/sections/environmentGlobalsSection.ts");

          return environmentGlobalsSection;
        },
      },
      "environments.claims": {
        async load() {
          const {
            environmentClaimsSection,
          } = await import("#project/environments/config/sections/environmentClaimsSection.ts");

          return environmentClaimsSection;
        },
      },
      "bin": {
        async load() {
          const {
            binSection,
          } = await import("#project/environments/config/sections/binSection.ts");

          return binSection;
        },
      },
      "bin.options": {
        input: "bin",
        async load() {
          const {
            binOptionsSection,
          } = await import("#project/environments/config/sections/binOptionsSection.ts");

          return binOptionsSection;
        },
      },
      "scripts": {
        async load() {
          const {
            scriptsSection,
          } = await import("#project/environments/config/sections/scriptsSection.ts");

          return scriptsSection;
        },
      },
      "scripts.options": {
        input: "scripts",
        async load() {
          const {
            scriptsOptionsSection,
          } = await import("#project/environments/config/sections/scriptsOptionsSection.ts");

          return scriptsOptionsSection;
        },
      },
      "src": {
        async load() {
          const {
            sourceSection,
          } = await import("#project/environments/config/sections/sourceSection.ts");

          return sourceSection;
        },
      },
      "src.options": {
        input: "src",
        async load() {
          const {
            sourceOptionsSection,
          } = await import("#project/environments/config/sections/sourceOptionsSection.ts");

          return sourceOptionsSection;
        },
      },
      "tests": {
        async load() {
          const {
            testsSection,
          } = await import("#project/environments/config/sections/testsSection.ts");

          return testsSection;
        },
      },
      "tests.options": {
        input: "tests",
        async load() {
          const {
            testsOptionsSection,
          } = await import("#project/environments/config/sections/testsOptionsSection.ts");

          return testsOptionsSection;
        },
      },
      "tooling": {
        async load() {
          const {
            toolingSection,
          } = await import("#project/environments/config/sections/toolingSection.ts");

          return toolingSection;
        },
      },
      "tooling.options": {
        input: "tooling",
        async load() {
          const {
            toolingOptionsSection,
          } = await import("#project/environments/config/sections/toolingOptionsSection.ts");

          return toolingOptionsSection;
        },
      },
      "data": {
        async load() {
          const {
            dataSection,
          } = await import("#project/environments/config/sections/dataSection.ts");

          return dataSection;
        },
      },
      "data.options": {
        input: "data",
        async load() {
          const {
            dataOptionsSection,
          } = await import("#project/environments/config/sections/dataOptionsSection.ts");

          return dataOptionsSection;
        },
      },
      "static": {
        async load() {
          const {
            staticSection,
          } = await import("#project/environments/config/sections/staticSection.ts");

          return staticSection;
        },
      },
      "static.options": {
        input: "static",
        async load() {
          const {
            staticOptionsSection,
          } = await import("#project/environments/config/sections/staticOptionsSection.ts");

          return staticOptionsSection;
        },
      },
      "reference": {
        async load() {
          const {
            referenceSection,
          } = await import("#project/environments/config/sections/referenceSection.ts");

          return referenceSection;
        },
      },
      "reference.options": {
        input: "reference",
        async load() {
          const {
            referenceOptionsSection,
          } = await import("#project/environments/config/sections/referenceOptionsSection.ts");

          return referenceOptionsSection;
        },
      },
      "define": {
        input: "define",
        async load() {
          const {
            defineSection,
          } = await import("#project/environments/config/sections/defineSection.ts");

          return defineSection;
        },
      },
      "runtime": {
        scope: "inherited",
        input: "runtime",
        async load() {
          const {
            runtimeSection,
          } = await import("#project/environments/config/sections/runtimeSection.ts");

          return runtimeSection;
        },
      },
    },
    files: {
      coverage: {
        title: "Coverage",
        committed: false,
        async locate(config): Promise<FileLocation> {
          const { coverageDir } = await config.resolve("tests");

          return { directory: coverageDir };
        },
      },
      foreign: {
        title: "Other toolchains' projects",
        formatted: false,
        linted: false,
        async locate(config): Promise<FileLocation | undefined> {
          const {
            listForeignNamespaces,
          } = await import("#project/environments/operations/listForeignNamespaces.ts");

          const namespaces = await listForeignNamespaces(config);

          const globs = namespaces.flatMap((namespace) => namespace.globs);

          return globs.length === 0 ? undefined : { globs };
        },
      },
      static: {
        title: "Static files",
        linted: false,
        scope: "scoped",
        async locate(config): Promise<FileLocation | undefined> {
          const { active, dirs } = await config.resolve("static");

          if (!active) {
            return;
          }

          return {
            globs: dirs.map((directory) => {
              return `${directory}/**`;
            }),
          };
        },
      },
    },
  },
  contributes: {
    "languages.comments": [javascriptComments],
    "namespaceKinds": builtinNamespaceKinds,
    "environmentPresets": builtinEnvironmentPresets,
    "environments": [
      {
        name: "src",
        title: "the src environment's files",
      },
      {
        name: "tests",
        title: "the tests environment's files",
      },
      {
        name: "bin",
        title: "the bin environment's files",
      },
      {
        name: "scripts",
        title: "the scripts environment's files",
      },
      {
        name: "tooling",
        title: "the tooling environment's files",
      },
      {
        name: "data",
        title: "the data environment's files",
      },
      {
        name: "static",
        title: "the static environment's files",
      },
      {
        name: "reference",
        title: "the reference environment's files",
      },
    ],
  },
} satisfies Extension;

declare global {
  namespace Engrenage {
    interface Environments {
      src: true;
      tests: true;
      bin: true;
      scripts: true;
      tooling: true;
      data: true;
      static: true;
      reference: true;
    }
  }
}
