import {
  barrelDirective,
  barrelExportsEntry,
  barrelsTarget,
  typescript,
  typescriptComments,
  typescriptExtensions,
  typescriptIntegration,
} from "#tools/typescript/constants";
import type { Extension, FileLocation } from "#project/config";
import type { File } from "#types";

/**
 * Owns the `barrels.exports` slot, the `declarations` config key, the TypeScript
 * cache, env file, environment tsconfigs and barrels, registers the TypeScript
 * language through its batiment language extension, contributes the `tsconfig`
 * role, its comment syntax, the `barrel` and `define` directives and the
 * TypeScript comment directives as line markers and its VS Code integration, and
 * syncs barrels, tsconfigs, aliases, globals and workspaces.
 */
export default {
  name: "tools/typescript",
  batiment: {
    name: "tools/typescript",
    contributes: {
      languages: [
        {
          name: typescript,
          extensions: typescriptExtensions,
          modules: true,
          declarations: ".d.ts",
          async configure() {
            const {
              listTypescriptExtensions,
            } = await import("#tools/typescript/utils/listTypescriptExtensions.ts");

            return listTypescriptExtensions;
          },
        },
      ],
    },
  },
  owns: {
    slots: {
      "barrels.exports": { entry: barrelExportsEntry },
    },
    keys: {
      declarations: {
        scope: "project",
        async load() {
          const {
            declarationsSection,
          } = await import("#tools/typescript/config/sections/declarationsSection.ts");

          return declarationsSection;
        },
      },
    },
    files: {
      "cache.typescript": {
        title: "Cache",
        committed: false,
        async locate(config): Promise<FileLocation> {
          const cache = await config.resolve("cache");

          return { directory: cache.for(typescript) };
        },
      },
      "typescript.env": {
        title: "TypeScript",
        scope: "scoped",
        async locate(config): Promise<FileLocation | undefined> {
          const {
            locateDefineDeclarations,
          } = await import("#tools/typescript/operations/locateDefineDeclarations.ts");

          return locateDefineDeclarations(config);
        },
      },
      "tsconfig.environments": {
        title: "TypeScript",
        async locate(config): Promise<FileLocation | undefined> {
          const {
            locateEnvironmentTsconfigs,
          } = await import("#tools/typescript/operations/locateEnvironmentTsconfigs.ts");

          return locateEnvironmentTsconfigs(config);
        },
      },
      // @debt the barrels are located as literal paths passed as globs, so a path holding glob syntax (`[id]`) matches other files or none
      "typescript.barrels": {
        title: "TypeScript",
        async locate(config): Promise<FileLocation | undefined> {
          const {
            planScopeBarrels,
          } = await import("#tools/typescript/operations/planScopeBarrels.ts");

          const plans = await planScopeBarrels(config);

          return plans.length === 0
            ? undefined
            : { globs: plans.map(({ file }) => file) };
        },
      },
    },
    parts: {
      "package.json#imports": true,
      "tsconfig#paths": true,
    },
    markers: {
      "ts-expect-error": true,
      "ts-ignore": true,
      "ts-nocheck": true,
      "ts-check": true,
    },
    directives: {
      [barrelDirective]: {
        async files(config): Promise<readonly File[]> {
          const {
            listBarrelCandidates,
          } = await import("#tools/typescript/operations/listBarrelCandidates.ts");

          // @debt `@barrel` blocks fill against the root's structure only, so a workspace's blocks go unfilled
          return listBarrelCandidates(
            config.context.filesystem,
            await config.resolve("structure"),
          );
        },
        async load() {
          const {
            fillBarrelBlock,
          } = await import("#tools/typescript/operations/fillBarrelBlock.ts");

          return fillBarrelBlock;
        },
      },
      define: {
        async files(config): Promise<readonly File[]> {
          const {
            listDefineFiles,
          } = await import("#tools/typescript/operations/listDefineFiles.ts");

          return listDefineFiles(config);
        },
        async load() {
          const {
            fillDefineBlock,
          } = await import("#tools/typescript/operations/fillDefineBlock.ts");

          return fillDefineBlock;
        },
      },
    },
  },
  contributes: {
    "roles": [
      {
        name: "tsconfig",
        async load() {
          const {
            tsconfig,
          } = await import("#tools/typescript/presets/tsconfig.ts");

          return tsconfig;
        },
        environments: ["src", "tests", "bin", "scripts", "tooling"],
        languages: [typescript],
      },
    ],
    "languages.comments": [typescriptComments],
    "vscode.integrations": [typescriptIntegration],
    "sync.targets": [
      {
        name: barrelsTarget,
        stage: "generate",
        produces: ["typescript.barrels"],
        async load() {
          const {
            syncBarrelFiles,
          } = await import("#tools/typescript/setup/syncBarrelFiles.ts");

          return syncBarrelFiles;
        },
      },
      {
        name: "tsconfig",
        stage: "write",
        produces: ["tsconfig"],
        async load() {
          const {
            syncTsconfigFiles,
          } = await import("#tools/typescript/setup/syncTsconfigFiles.ts");

          return syncTsconfigFiles;
        },
      },
      {
        name: "aliases",
        stage: "write",
        reads: ["tsconfig"],
        produces: ["package.json#imports", "tsconfig#paths"],
        async load() {
          const {
            syncAliases,
          } = await import("#tools/typescript/setup/syncAliases.ts");

          return syncAliases;
        },
      },
      {
        name: "globals",
        stage: "write",
        reads: ["tsconfig"],
        async load() {
          const {
            syncEnvFile,
          } = await import("#tools/typescript/setup/syncEnvFile.ts");

          return syncEnvFile;
        },
      },
      {
        name: "workspaces",
        stage: "write",
        reads: ["tsconfig"],
        async load() {
          const {
            syncWorkspaceFiles,
          } = await import("#tools/typescript/setup/syncWorkspaceFiles.ts");

          return syncWorkspaceFiles;
        },
      },
    ],
  },
} satisfies Extension;
