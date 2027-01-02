import { createConsoleReporter, type Reporter } from "@auaust/extendo/reports";
import {
  collectExtensions,
  type Finding as ExtensionFinding,
} from "@auaust/nexus/extensions";
import { freeze, isNonEmptyArray, isNotString } from "@auaust/toolkit";
import { assemble, flatMap, includes, join, map } from "@auaust/toolkit/array";
import { getOrSet } from "@auaust/toolkit/maplike";
import { startsWith } from "@auaust/toolkit/string";
import type { Finding, OptionSource } from "@auaust/nexus/options";

import { collectLanguages } from "#batiment/languages";
import { rootScope } from "#batiment/scopes/constants";
import { typescriptExtension } from "#batiment/typescript/adapters/typescriptExtension.ts";
import {
  createFilesystem,
  createFilesystemView,
  resolveWithin,
  type Filesystem,
} from "#foundation/filesystem";
import { loadLazy } from "#foundation/modules";
import {
  createResolver,
  type FindingReporter,
  type KeyedSection,
} from "#foundation/options";
import { describeThrown } from "#foundation/thrown";
import { unpresettable } from "#project/config/constants";
import { createReadFiles } from "#project/config/factories/createReadFiles.ts";
import { listBuiltinExtensions } from "#project/config/operations/listBuiltinExtensions.ts";
import { loadPresetLayers } from "#project/config/operations/loadPresetLayers.ts";
import { checkDirectiveNames } from "#project/config/utils/checkDirectiveNames.ts";
import { checkFileParts } from "#project/config/utils/checkFileParts.ts";
import { checkPresetActivations } from "#project/config/utils/checkPresetActivations.ts";
import { checkScopeInputs } from "#project/config/utils/checkScopeInputs.ts";
import { explainInactive } from "#project/config/utils/explainInactive.ts";
import { isExtensionActive } from "#project/config/utils/isExtensionActive.ts";
import { listFindings } from "#project/config/utils/listFindings.ts";
import { listInputScopes } from "#project/config/utils/listInputScopes.ts";
import { readExtensions } from "#project/config/utils/readExtensions.ts";
import { readGlobLayers } from "#project/config/utils/readGlobLayers.ts";
import { readPackageDefinitions } from "#project/config/utils/readPackageDefinitions.ts";
import type { MatchedWorkspace } from "#batiment/context";
import type { ReadFiles } from "#project/config/apis";
import type {
  ConfigContext,
  ConfigResolver,
  ConfigSections,
  Extension,
  LoadedConfig,
  RawConfig,
} from "#project/config/types";
import type { Directory, File, PackageName } from "#types";

import manifest from "#package.json" with { type: "json" };

const inheritedSource = "root config";

export function createProjectConfig({
  root,
  raw,
  configFile,
  builtins = listBuiltinExtensions(),
  packages = new Map(),
  readFiles = createReadFiles(),
  filesystem = createFilesystem(root, { readFile: readFiles.read }),
  reporter = createConsoleReporter(),
}: {
  root: Directory;
  raw: RawConfig;
  configFile: File | undefined;
  /**
   * Engrenage's own extensions, by default without what other packages declare.
   */
  builtins?: readonly Extension[];
  /**
   * The extension standing for each package `raw` lists by name.
   */
  packages?: ReadonlyMap<PackageName, Extension>;
  readFiles?: ReadFiles;
  filesystem?: Filesystem;
  reporter?: Reporter;
}): LoadedConfig {
  const source = configFile ?? root;

  const { extensions: listedOptions, choices } = readExtensions(raw, {
    source,
    builtins,
  });

  const definitionFindings: ExtensionFinding[] = [];

  const listedExtensions = map(listedOptions, (listed): Extension => {
    if (isNotString(listed)) {
      return listed;
    }

    const loaded = packages.get(listed);

    if (loaded === undefined) {
      throw new Error(
        `Package "${listed}", listed in ${source}, was not loaded: load the config with loadConfig`,
      );
    }

    const { extension, findings } = readPackageDefinitions(loaded);

    definitionFindings.push(...findings);

    return extension;
  });

  const extensions = [...builtins, ...listedExtensions];

  const registry = collectExtensions<Extension, ConfigResolver>(extensions, {
    choices,
    isActive: isExtensionActive,
    explainInactive,
    leavesOutRefused({ update, owner }): boolean {
      return update === owner.name;
    },
    matches(read, produced): boolean {
      return produced === read || startsWith(produced, `${read}#`);
    },
  });

  const languages = collectLanguages([
    typescriptExtension,
    ...flatMap(registry.extensions, ({ batiment }) => {
      return batiment == null ? [] : [batiment];
    }),
  ]);

  checkFileParts(registry);

  checkDirectiveNames(registry);

  checkPresetActivations(registry);

  async function refuse(
    key: string,
    reader: ConfigResolver,
  ): Promise<string | undefined> {
    const owner = registry.owner("keys", key);

    const requires = owner?.requires ?? [];

    if (
      owner === undefined ||
      (owner.when === undefined && !isNonEmptyArray(requires))
    ) {
      return;
    }

    try {
      if (await registry.isActive(owner.name, reader)) {
        return;
      }
    } catch (error) {
      const message = describeThrown(error);

      return `Config key "${key}" belongs to ${owner.name}, whose requirements are unmet: ${message}`;
    }

    const explanation = explainInactive(owner);
    const refusal = `Config key "${key}" belongs to ${owner.name}, which is inactive`;

    return explanation === undefined ? refusal : `${refusal}: ${explanation}`;
  }

  async function load(
    key: string,
  ): Promise<KeyedSection<ConfigResolver> | undefined> {
    const declaration = registry.get("keys", key);

    if (declaration !== undefined) {
      return {
        input: declaration.input,
        section: await loadLazy(declaration),
      };
    }
  }

  const names = map(registry.extensions, ({ name }) => name);

  const presetLayers = new WeakMap<object, Promise<readonly OptionSource[]>>();

  async function presetDefaults(
    input: string,
    reader: ConfigResolver,
  ): Promise<readonly OptionSource[]> {
    if (includes(unpresettable, input)) {
      return [];
    }

    const preset = await reader.resolve("preset");

    if (preset === false) {
      return [];
    }

    const pending = getOrSet(presetLayers, preset, () => {
      return loadPresetLayers(preset);
    });

    return pending;
  }

  const inputScopes = listInputScopes(registry);

  const children = new Map<Directory, Promise<LoadedConfig>>();

  const created = new Set<LoadedConfig>();

  const copies: LoadedConfig[] = [];

  function copy({
    reporter: copied = reporter,
  }: { reporter?: Reporter } = {}): LoadedConfig {
    const copiedConfig = createProjectConfig({
      root,
      raw,
      configFile,
      builtins,
      packages,
      reporter: copied,
    });

    copies.push(copiedConfig);

    return copiedConfig;
  }

  const optionFindings: Finding[] = [];

  function collect(finding: Finding): void {
    optionFindings.push(finding);
  }

  // @debt a list the root sets and only a workspace resolves has its findings dropped, as the inherited layer names no file; that layer naming the config file would tell them, changing the origins it gives
  function collectOwn(finding: Finding): void {
    if (finding.source !== inheritedSource) {
      collect(finding);
    }
  }

  function createConfig({
    dir,
    view,
    input,
    origin: from,
    defaults,
    report,
    parent,
  }: {
    dir: Directory;
    view: Filesystem;
    input: RawConfig;
    origin: string;
    defaults(
      name: string,
      reader: ConfigResolver,
    ): Promise<readonly OptionSource[]>;
    report: FindingReporter;
    parent?: ConfigResolver;
  }): LoadedConfig {
    const directory = resolveWithin(root, dir);

    const resolver = createResolver<ConfigContext, ConfigSections>(
      input,
      {
        root: directory,
        scopeDir: dir,
        filesystem: view,
        readFiles,
        reporter,
        configFile,
        registry,
        languages,
        findings: () => {
          return listFindings(registry, languages, {
            definitions: definitionFindings,
            options: optionFindings,
            copies,
          });
        },
        report,
        path(...paths: string[]) {
          return resolveWithin(directory, ...paths);
        },
        // @debt a child resolver's `copy` returns a fresh root config, silently changing scope
        copy,
        workspace,
        scope,
      },
      {
        owner: manifest,
        source: from,
        sections: {
          load,
          refuse,
        },
        defaults,
        unknownNote: `Registered extensions: ${join(names, ", ")}`,
        report,
        ...(parent === undefined
          ? {}
          : {
              parent: {
                resolver: parent,
                delegates(key: string): boolean {
                  return registry.get("keys", key)?.scope === "project";
                },
              },
            }),
      },
    );

    return freeze(resolver);
  }

  const project = createConfig({
    dir: rootScope,
    view: filesystem,
    input: raw,
    origin: source,
    defaults: presetDefaults,
    report: collect,
  });

  async function createWorkspaceConfig({
    dir,
    file,
    remainder,
    glob,
  }: MatchedWorkspace): Promise<LoadedConfig> {
    await project.resolve("workspaces.options");

    checkScopeInputs(inputScopes, remainder, file);

    const { configured, inherited } = glob === undefined
      ? { configured: undefined, inherited: [] }
      : readGlobLayers({
          raw,
          glob,
          defaults: await presetDefaults("workspaces", project),
          scopes: inputScopes,
        });

    const child = createConfig({
      dir,
      view: createFilesystemView(filesystem, root, dir),
      input: remainder,
      origin: file,
      report: collectOwn,
      parent: project,
      async defaults(name, reader): Promise<readonly OptionSource[]> {
        const scope = inputScopes.get(name);

        // @debt entries the root config itself sets reach a workspace as a layer, not as input, so an inherited object option declaring a default would resolve with it beneath them here and without it at the root
        const shared = scope?.scope === "inherited"
          ? await project.input(scope.key)
          : undefined;

        return assemble(
          configured !== undefined && [configured],
          await presetDefaults(name, reader),
          inherited,
          shared !== undefined && [
            {
              name: inheritedSource,
              kind: "default" as const,
              value: { [name]: shared },
            },
          ],
        );
      },
    });

    created.add(child);

    return child;
  }

  function workspace(matched: MatchedWorkspace): Promise<LoadedConfig> {
    const known = children.get(matched.dir);

    if (known !== undefined) {
      return known;
    }

    const pending = createWorkspaceConfig(matched);

    children.set(matched.dir, pending);

    return pending;
  }

  async function scope(dir: Directory): Promise<LoadedConfig> {
    if (dir === rootScope) {
      return config;
    }

    const context = await project.resolve("structure.context");

    await context.discover();

    const known = children.get(dir);

    if (known === undefined) {
      throw new Error(`No workspace lies at ${dir}`);
    }

    return known;
  }

  const config: LoadedConfig = freeze({
    ...project,
    forget() {
      project.forget();

      for (const child of created) {
        child.forget();
      }
    },
  });

  return config;
}
