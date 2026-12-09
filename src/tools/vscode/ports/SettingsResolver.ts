import type { LoadedConfig } from "#project/config";
import type { Settings } from "#tools/vscode/types";

/**
 * Derives an integration's VS Code settings from the project.
 *
 * @experimental
 */
export type SettingsResolver = (config: LoadedConfig) => Promise<Settings>;
