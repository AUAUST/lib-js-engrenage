import { difference, filterMap, map } from "@auaust/toolkit/array";
import { awaitAll } from "@auaust/toolkit/async";
import type { HookGuards } from "@auaust/metalbrain/claude";
import type { HostFunctions } from "@auaust/metalbrain/config";

import { claudePermissions } from "#tools/metalbrain/claude/constants";
import { loadMetalbrain } from "#tools/metalbrain/package";
import type { LoadedConfig } from "#project/config";

/**
 * Names of the extensions whose features and rule generators metalbrain
 * already has.
 */
async function loadOwnFeatures({
  context: { root },
}: LoadedConfig): Promise<readonly string[]> {
  const { ownFeatures } = await loadMetalbrain(root, "commands/constants");

  return ownFeatures;
}

/**
 * Where a project sets each option of metalbrain that engrenage states itself.
 */
const optionPlaces = new Map([
  ["attribution", "`agents.attribution` in the engrenage config"],
  ["extensions", "`extensions` in the engrenage config"],
  ["github.repositories", "`github.repositories` in the engrenage config"],
  ["github.repository", "`repository` in `package.json`"],
  ["instructionFiles", "`agents.instructionFiles` in the engrenage config"],
  ["preferred", "`agents.preferred` in the engrenage config"],
]);

/**
 * Metalbrain's `host` functions on the config `load` answers, each loading
 * it and its own code only when called; the hooks' guards are apart, in
 * `createHookGuards`.
 */
export function createHostFunctions(
  load: () => Promise<LoadedConfig>,
): Required<Omit<HostFunctions, keyof HookGuards>> {
  return {
    async format(content, file) {
      const {
        loadInstructionFormatter,
      } = await import("#tools/metalbrain/operations/loadInstructionFormatter.ts");

      const format = await loadInstructionFormatter(await load());

      return format(content, file);
    },
    async listComments() {
      const {
        createProjectCommentLister,
      } = await import("#tools/metalbrain/adapters/createProjectCommentLister.ts");

      return createProjectCommentLister(await load())();
    },
    async lintEdit(file) {
      const {
        lintEditedFile,
      } = await import("#tools/metalbrain/operations/lintEditedFile.ts");

      return lintEditedFile(await load(), file);
    },
    async listLinkedCheckouts(directory) {
      const { readLinkedCheckouts } = await import("#tools/pnpm");

      return readLinkedCheckouts(directory);
    },
    async listLocalFiles(own) {
      const {
        listLocalFilePatterns,
      } = await import("#tools/metalbrain/operations/listLocalFilePatterns.ts");

      return listLocalFilePatterns(await load(), own);
    },
    async locateCache(name) {
      const config = await load();

      const caches = await config.resolve("cache");

      return caches.for(name);
    },
    async listFeatures() {
      const {
        listActiveExtensions,
      } = await import("#tools/metalbrain/operations/listActiveExtensions.ts");

      const config = await load();

      const [active, ownFeatures] = await awaitAll([
        listActiveExtensions(config),
        loadOwnFeatures(config),
      ]);

      return difference(
        map(active, ({ name }) => name),
        ownFeatures,
      );
    },
    async listDirectives() {
      const {
        context: { registry, root },
      } = await load();

      const {
        metalbrainFeature,
      } = await loadMetalbrain(root, "commands/constants");

      return filterMap(
        [...registry.list("directives"), ...registry.list("markers")],
        ({ key, owner }) => {
          return owner.name === metalbrainFeature ? undefined : key;
        },
      );
    },
    async listFillers() {
      const config = await load();

      const {
        bindAgentFillers,
      } = await loadMetalbrain(config.context.root, "instructions");

      return bindAgentFillers(
        await config.context.registry.contributions("agents.fillers", config),
        config,
      );
    },
    async listRuleGenerators() {
      const {
        listRuleGenerators,
      } = await import("#tools/metalbrain/operations/listRuleGenerators.ts");

      const config = await load();

      return listRuleGenerators(config, {
        except: await loadOwnFeatures(config),
      });
    },
    async locateExport(name, path) {
      const {
        locateOwnExport,
      } = await import("#tools/metalbrain/operations/locateOwnExport.ts");

      return locateOwnExport(await load(), name, path);
    },
    listDeniedPermissions() {
      return claudePermissions.deny;
    },
    describeOption(name) {
      return optionPlaces.get(name);
    },
  };
}
