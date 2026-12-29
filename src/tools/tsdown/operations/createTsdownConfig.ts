import { readFile } from "node:fs/promises";

import { assemble, map } from "@auaust/toolkit/array";
import { defined, keys } from "@auaust/toolkit/object";
import type { Maybe } from "@auaust/toolkit/types";

import { noRoles } from "#batiment/roles/constants";
import { arethetypeswrongCore, packageJsonFile, publint } from "#constants";
import { parseJson } from "#foundation/json";
import { validate } from "#foundation/options";
import { resolveBuildTarget } from "#project/baseline";
import {
  createDefine,
  resolveEntriesRuntime,
  resolveEnvironmentTsconfig,
} from "#project/environments";
import { listImportedScopes } from "#project/structure";
import { optionsSchema } from "#tools/tsdown/config/schemas/optionsSchema.ts";
import { mainFields } from "#tools/tsdown/constants";
import { createTsdownPlugins } from "#tools/tsdown/operations/createTsdownPlugins.ts";
import { resolveCommandEntries } from "#tools/tsdown/operations/resolveCommandEntries.ts";
import { resolveSourceEntries } from "#tools/tsdown/operations/resolveSourceEntries.ts";
import { createTsdownEntries } from "#tools/tsdown/utils/createTsdownEntries.ts";
import { resolveDataExports } from "#tools/tsdown/utils/resolveDataExports.ts";
import type { LoadedConfig } from "#project/config";
import type { Config, Options } from "#tools/tsdown/types";
import type { File } from "#types";

async function readPackageSnapshot(path: File): Promise<string> {
  const content = await readFile(path, "utf-8");

  return JSON.stringify(parseJson(content, path));
}

// @debt the build owns the `exports` it writes into package.json, so a hand edit drifting from `data.exports` passes `sync --check` and fails only a CI build; sync should write them
async function assertPackageUnchanged(path: File, snapshot: string) {
  if ((await readPackageSnapshot(path)) !== snapshot) {
    throw new Error(
      `${path} changed during the build: build locally and commit the regenerated file`,
    );
  }
}

// @debt rolldown's `output.keepNames` would also keep the names bundling renames, but rolldown-plugin-dts leaves its `__name` helper imported from the JS runtime chunk in declaration chunks, so the minifier keeps names instead; switch back once the plugin strips that helper
function resolveMinify(minify: boolean | "keepNames") {
  if (minify !== "keepNames") {
    return minify;
  }

  return {
    compress: {
      keepNames: { function: true, class: true },
    },
    mangle: {
      keepNames: { function: true, class: true },
    },
  };
}

/**
 * Builds the tsdown config of a loaded config: ESM entries from the package
 * exports and commands, declarations, plugins and packaging checks of the
 * installed tools.
 *
 * @throws {Error} No `package.json` exists or it does not declare
 * `"type": "module"`, no output directory is set, an option is invalid,
 * or entries conflict.
 */
export async function createTsdownConfig(
  config: LoadedConfig,
  {
    ci,
  }: {
    /**
     * Fails the build when it changes `package.json`.
     */
    ci: boolean;
  },
  options?: Maybe<Options>,
): Promise<Config> {
  const {
    bundle,
    plugins,
  } = validate(optionsSchema, options ?? {}, "tsdown options");

  const root = config.context.root;

  const packageJson = await config.resolve("packageJson");

  const packageJsonPath = await config.resolve("packageJsonPath");

  const tsconfigPath = await config.resolve("tsconfigPath");

  const source = await resolveEnvironmentTsconfig(config, "src");

  const declarationsTsconfigPath = await source.path;

  // @debt repeats the "No package.json found" guard of createManifestEditor and syncChangesetConfig
  if (packageJsonPath === undefined) {
    throw new Error(`No ${packageJsonFile} found in ${root}`);
  }

  if (packageJson.optional.type !== "module") {
    throw new Error(
      `${packageJsonPath} must declare "type": "module": libraries ship ESM only`,
    );
  }

  const { typed, sourcemap, clean, minify } = await config.resolve("build");

  const outDir = await config.resolve("build.outDir");

  if (outDir === undefined) {
    throw new Error(
      `No output directory for ${root}: set build.outDir in the engrenage config or compilerOptions.outDir in the tsconfig, or select a build tool providing one`,
    );
  }

  const sourceEntries = await resolveSourceEntries({
    packageJson,
    root,
    exposed: await config.resolve("src.exports"),
    tsconfig: await config.resolve("tsconfig"),
  });

  const runtime = await resolveEntriesRuntime(
    config,
    map(sourceEntries, ({ path }) => path),
  );

  const roles = await config.resolve("environmentRoles");

  const bins = await resolveCommandEntries({
    bin: await config.resolve("bin"),
    roles: roles.bin ?? noRoles,
    filesystem: config.context.filesystem,
  });

  const customExports = resolveDataExports(
    { data: await config.resolve("data") },
    sourceEntries,
  );

  const packageSnapshot = await readPackageSnapshot(packageJsonPath);

  const dependencies = await config.resolve("dependencies");

  return {
    cwd: root,
    entry: createTsdownEntries(sourceEntries, bins),
    format: "esm",
    ...(runtime === undefined
      ? {}
      : {
          target: resolveBuildTarget(runtime),
        }),
    outDir,
    clean: clean === "all",
    // @debt repeated === undefined checks instead of having a proper "prop if define" utility
    ...defined({ tsconfig: tsconfigPath }),
    dts: {
      ...defined({ tsconfig: declarationsTsconfigPath }),
      tsc: {
        eager: typed,
      },
      compilerOptions: {
        declaration: typed,
        noEmit: false,
      },
      sourcemap,
    },
    exports: {
      enabled: true,
      bin: false,
      packageJson: false,
      exclude: keys(bins),
      customExports,
    },
    sourcemap,
    plugins: await createTsdownPlugins(config, {
      switches: plugins,
      packageName: packageJson.name,
      sourceEntries,
      commands: keys(bins),
      outDir,
    }),
    define: await createDefine(config, {
      isTesting: false,
      imported: await listImportedScopes(config),
    }),
    report: false,
    publint: dependencies.hasDependency(publint),
    attw: {
      enabled: dependencies.hasDependency(arethetypeswrongCore),
      profile: "node16",
      ignoreRules: ["cjs-resolves-to-esm"],
    },
    deps: {
      // @debt bundling a new dependency means hand-adding it and its dependency closure to the generated `inlinedDependencies` field; bundling a package should bring its own dependency closure
      onlyBundle: assemble(bundle ?? packageJson.optional.inlinedDependencies),
    },
    inputOptions: {
      resolve: {
        mainFields: [...mainFields],
      },
    },
    ...(typed
      ? {
          outputOptions: {
            comments: {
              jsdoc: false,
              legal: true,
              annotation: true,
            },
          },
        }
      : {}),
    failOnWarn: true,
    minify: resolveMinify(minify),
    hooks: {
      async "build:done"() {
        if (ci) {
          await assertPackageUnchanged(packageJsonPath, packageSnapshot);
        }
      },
    },
  };
}
