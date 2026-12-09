import type { EnvironmentRegistration } from "#batiment/environments";

/**
 * An environment registration the `environments` key resolves, with the statements
 * of the top-level namespace it places when its preset names a namespace kind.
 */
export interface ConfiguredRegistration extends EnvironmentRegistration {
  /**
   * The purpose of the top-level namespace the registration places.
   */
  readonly purpose?: string;
  /**
   * The debt of the top-level namespace the registration places.
   */
  readonly debt?: string;
}
