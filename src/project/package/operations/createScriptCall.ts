import { resolvePackageScripts } from "#project/package/operations/resolvePackageScripts.ts";
import type { ResolveCommand } from "#project/package/ports";

/**
 * Resolves to `pnpm run <script>` while the contributed `script`
 * resolves a command.
 */
export function createScriptCall(script: string): ResolveCommand {
  return async function resolveCommand(config) {
    const scripts = await resolvePackageScripts(config, [script]);

    return scripts.has(script) ? `pnpm run ${script}` : undefined;
  };
}
