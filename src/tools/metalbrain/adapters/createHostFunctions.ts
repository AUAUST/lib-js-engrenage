import type { HostFunctions } from "@auaust/metalbrain/config";

import type { LoadedConfig } from "#project/config";
import type { HookGuards } from "#tools/metalbrain/types";

/**
 * Where a project sets each option of metalbrain that engrenage states itself.
 */
const optionPlaces = new Map([
  ["attribution", "`agents.attribution` in the engrenage config"],
  ["extensions", "`extensions` in the engrenage config"],
  ["foreignDirectives", "the extensions of the engrenage config"],
  ["github.repositories", "`github.repositories` in the engrenage config"],
  ["github.repository", "`repository` in `package.json`"],
  ["instructionFiles", "`agents.instructionFiles` in the engrenage config"],
  ["localFiles", "`git.local.files` in the engrenage config"],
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
    async listLintedEndings() {
      const { listLintedEndings } = await import("#tools/eslint");

      return listLintedEndings(await load());
    },
    async listLinkedCheckouts(directory) {
      const { readLinkedCheckouts } = await import("#tools/pnpm");

      return readLinkedCheckouts(directory);
    },
    async locateCache(name) {
      const config = await load();

      const caches = await config.resolve("cache");

      return caches.for(name);
    },
    async locateExport(name, path) {
      const {
        locateOwnExport,
      } = await import("#tools/metalbrain/operations/locateOwnExport.ts");

      return locateOwnExport(await load(), name, path);
    },
    describeOption(name) {
      return optionPlaces.get(name);
    },
  };
}
