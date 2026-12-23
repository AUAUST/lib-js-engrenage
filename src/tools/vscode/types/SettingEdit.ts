import type { JsonEdit } from "#foundation/json";

/**
 * A setting to merge into a settings file.
 */
export interface SettingEdit extends JsonEdit {
  /**
   * The property identifying each object the setting lists.
   */
  readonly identifier?: string;
}
