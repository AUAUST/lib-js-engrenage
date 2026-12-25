import { filterMap } from "@auaust/toolkit/array";

import { metalbrainFeature } from "#metalbrain/commands/constants";
import { claudePermissions } from "#tools/metalbrain/claude/constants";
import type { HookGuards } from "#metalbrain/claude";
import type { HostFunctions } from "#metalbrain/config";
import type { LoadedConfig } from "#project/config";

/**
 * Metalbrain's `host` functions on the config `load` answers, each loading
 * it and its own code only when called; the hooks' guards are apart, in
 * `createHookGuards`.
 */
export function createHostFunctions(
  load: () => Promise<LoadedConfig>,
  {
    except = [],
  }: {
    /**
     * Names of the extensions whose features and rule generators metalbrain
     * already has.
     */
    readonly except?: readonly string[];
  } = {},
): Required<Omit<HostFunctions, keyof HookGuards>> {
  return {
    async format(content, file) {
      const config = await load();

      const {
        loadInstructionFormatter,
      } = await import("#tools/metalbrain/operations/loadInstructionFormatter.ts");

      const format = await loadInstructionFormatter(config);

      return format(content, file);
    },
    async listComments() {
      const config = await load();

      const {
        createProjectCommentLister,
      } = await import("#tools/metalbrain/adapters/createProjectCommentLister.ts");

      return createProjectCommentLister(config)();
    },
    async lintEdit(file) {
      const config = await load();

      const {
        lintEditedFile,
      } = await import("#tools/metalbrain/operations/lintEditedFile.ts");

      return lintEditedFile(config, file);
    },
    async listLinkedCheckouts(directory) {
      const { readLinkedCheckouts } = await import("#tools/pnpm");

      return readLinkedCheckouts(directory);
    },
    async listLocalFiles(own) {
      const config = await load();

      const {
        listLocalFilePatterns,
      } = await import("#tools/metalbrain/operations/listLocalFilePatterns.ts");

      return listLocalFilePatterns(config, own);
    },
    async locateCache(name) {
      const config = await load();

      const caches = await config.resolve("cache");

      return caches.for(name);
    },
    async listFeatures() {
      const config = await load();

      const {
        listActiveExtensions,
      } = await import("#tools/metalbrain/operations/listActiveExtensions.ts");

      const active = await listActiveExtensions(config);

      return active
        .map(({ name }) => name)
        .filter((name) => !except.includes(name));
    },
    async listDirectives() {
      const {
        context: { registry },
      } = await load();

      return filterMap(
        [...registry.list("directives"), ...registry.list("markers")],
        ({ key, owner }) => {
          return owner.name === metalbrainFeature ? undefined : key;
        },
      );
    },
    async listFillers() {
      const config = await load();

      const { bindAgentFillers } = await import("#metalbrain/instructions");

      return bindAgentFillers(
        await config.context.registry.contributions("agents.fillers", config),
        config,
      );
    },
    async listRuleGenerators() {
      const config = await load();

      const {
        listRuleGenerators,
      } = await import("#tools/metalbrain/operations/listRuleGenerators.ts");

      return listRuleGenerators(config, { except });
    },
    async locateExport(name, path) {
      const config = await load();

      const {
        locateOwnExport,
      } = await import("#tools/metalbrain/operations/locateOwnExport.ts");

      return locateOwnExport(config, name, path);
    },
    listDeniedPermissions() {
      return claudePermissions.deny;
    },
  };
}
