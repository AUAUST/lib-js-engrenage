import type { EntryShape } from "@auaust/nexus/extensions";

import type { Lazy } from "#foundation/modules";
import type { SettingsResolver } from "#tools/vscode/ports/SettingsResolver.ts";
import type { Settings } from "#tools/vscode/types";
import type { PackageNames } from "#types";

/**
 * A tool's editor setup, contributed to the `vscode.integrations` slot by the
 * tool's domain: its VS Code settings and recommended extensions, applied
 * while the contributing extension is active and every package of `requires`
 * is a dependency.
 *
 * @experimental
 */
export interface IntegrationEntry extends EntryShape {
  /**
   * The tool the integration sets up.
   */
  readonly name: string;
  /**
   * Packages the project must depend on for the integration to apply.
   */
  readonly requires?: PackageNames | undefined;
  /**
   * VS Code settings merged into `.vscode/settings.json`.
   */
  readonly settings?: Settings | undefined;
  /**
   * Settings derived from the project, loaded only when the integration applies
   * and merged after `settings`.
   */
  readonly derived?: Lazy<SettingsResolver> | undefined;
  /**
   * For a setting holding a list of objects, the property identifying each
   * object: a listed object whose identity the file already holds is left as
   * the project wrote it.
   */
  readonly identifiers?: Readonly<Record<string, string>> | undefined;
  /**
   * VS Code extension IDs added to `.vscode/extensions.json`'s recommendations.
   */
  readonly extensions?: readonly string[] | undefined;
}

declare global {
  namespace Engrenage {
    interface Slots {
      "vscode.integrations": IntegrationEntry;
    }
  }
}
