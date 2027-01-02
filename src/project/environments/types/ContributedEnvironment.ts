import type { NamespaceKind } from "#batiment/scopes";
import type {
  EnvironmentEntry,
  ResolvedEnvironment,
} from "#project/environments/ports";

/**
 * An environment an extension contributes, one of a top-level namespace an
 * extension places, or one an `environments` registration places on a structured
 * top-level namespace.
 */
export interface ContributedEnvironment {
  readonly entry: Pick<EnvironmentEntry, "name">;
  readonly environment: ResolvedEnvironment;
  /**
   * The namespace kind discovery resolves for the top-level namespace the
   * environment covers, giving its boundary facts.
   */
  readonly namespace: NamespaceKind;
}
