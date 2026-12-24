import type { EnvironmentRegistration } from "#batiment/environments";
import type { ResolvedNamespaceFields } from "#batiment/scopes";
import type { Execution } from "#project/environments/types/Execution.ts";

/**
 * An environment registration the `environments` key resolves, with how it
 * executes and the statements of the top-level namespace it places when its
 * preset names a namespace kind.
 */
export interface ConfiguredRegistration extends EnvironmentRegistration {
  /**
   * The execution fields the environment sets instead of its preset's.
   */
  readonly execution?: Execution;
  /**
   * Whether the environment runs through a bundler pass, instead of its preset's.
   */
  readonly bundled?: boolean;
  /**
   * The purpose of the top-level namespace the registration places.
   */
  readonly purpose?: string;
  /**
   * The debt of the top-level namespace the registration places.
   */
  readonly debt?: string;
  /**
   * The fields extensions contribute to namespaces that the registration sets
   * for the top-level namespace it places.
   */
  readonly contributed?: Partial<ResolvedNamespaceFields>;
}
