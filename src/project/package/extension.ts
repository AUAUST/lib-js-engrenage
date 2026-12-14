import {
  packageJsonFile,
  scriptCommandEntry,
} from "#project/package/constants";
import type { Extension, FileLocation } from "#project/config";

/**
 * Owns the `dependencies`, `packageJsonPath`, `packageJson`, `version`, `license`,
 * `visibility` and `packageScripts` config keys, the package manifest file,
 * whose parts sync targets write, and the `package.scripts` slot; contributes
 * the `ci`, `ci:build` and `ready` scripts.
 */
export default {
  name: "project/package",
  owns: {
    keys: {
      dependencies: {
        async load() {
          const {
            dependenciesSection,
          } = await import("#project/package/config/sections/dependenciesSection.ts");

          return dependenciesSection;
        },
      },
      packageJsonPath: {
        async load() {
          const {
            packageJsonPathSection,
          } = await import("#project/package/config/sections/packageJsonPathSection.ts");

          return packageJsonPathSection;
        },
      },
      packageJson: {
        async load() {
          const {
            packageJsonSection,
          } = await import("#project/package/config/sections/packageJsonSection.ts");

          return packageJsonSection;
        },
      },
      version: {
        scope: "project",
        async load() {
          const {
            versionSection,
          } = await import("#project/package/config/sections/versionSection.ts");

          return versionSection;
        },
      },
      license: {
        scope: "project",
        async load() {
          const {
            licenseSection,
          } = await import("#project/package/config/sections/licenseSection.ts");

          return licenseSection;
        },
      },
      visibility: {
        scope: "project",
        input: "visibility",
        async load() {
          const {
            visibilitySection,
          } = await import("#project/package/config/sections/visibilitySection.ts");

          return visibilitySection;
        },
      },
      packageScripts: {
        scope: "project",
        input: "packageScripts",
        async load() {
          const {
            packageScriptsSection,
          } = await import("#project/package/config/sections/packageScriptsSection.ts");

          return packageScriptsSection;
        },
      },
    },
    slots: {
      "package.scripts": {
        stages: ["main", "verify"],
        entry: scriptCommandEntry,
      },
    },
    files: {
      "package.json": {
        parts: true,
        locate(): FileLocation {
          return { file: packageJsonFile };
        },
      },
    },
  },
  contributes: {
    "package.scripts": [
      {
        script: "ci",
        stage: "main",
        load() {
          return () => Promise.resolve("pnpm run ci:check");
        },
      },
      {
        script: "ci",
        stage: "verify",
        async load() {
          const {
            createBuildingCommand,
          } = await import("#project/package/operations/createBuildingCommand.ts");

          return createBuildingCommand("pnpm run ci:build");
        },
      },
      {
        script: "ci:build",
        stage: "main",
        async load() {
          const {
            createBuildingCommand,
          } = await import("#project/package/operations/createBuildingCommand.ts");

          return createBuildingCommand("pnpm run build");
        },
      },
      {
        script: "ready",
        stage: "main",
        load() {
          return () => {
            return Promise.resolve(
              "pnpm install --frozen-lockfile && engrenage sync && pnpm run ci",
            );
          };
        },
      },
    ],
  },
} satisfies Extension;
