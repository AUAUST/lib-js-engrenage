import type { CommandUsageError } from "#nexus/cli/errors/CommandUsageError.ts";
import type { CommandDeclaration } from "#nexus/cli/types/CommandDeclaration.ts";
import type { CommandPath } from "#nexus/cli/types/CommandPath.ts";
import type { ExtensionDeclaration } from "#nexus/cli/types/ExtensionDeclaration.ts";
import type { FailureDescriber } from "#nexus/cli/types/FailureDescriber.ts";
import type { RunOptionValues } from "#nexus/cli/types/RunOptionValues.ts";
import type { TakeOverRequest } from "#nexus/cli/types/TakeOverRequest.ts";

interface ResolvedInvocation {
  readonly kind: "invocation";
  readonly path: CommandPath;
  readonly declaration: CommandDeclaration;
  /**
   * The parameters the command's action receives.
   */
  readonly parameters: readonly unknown[];
  /**
   * The scenario the deepest command of the path declaring one prints for.
   */
  readonly scenario?: string;
  /**
   * Describes the invocation's failures: the deepest command of the path
   * declaring one.
   */
  readonly describe?: FailureDescriber;
  /**
   * Whether a run may chain the invocation with others: neither a forwarding
   * command nor below a command declaring itself unchainable.
   */
  readonly chainable: boolean;
  readonly runOptions: RunOptionValues;
  /**
   * The values given to the options of extensions, by option key.
   */
  readonly values: Readonly<Record<string, unknown>>;
}

interface ResolvedTakeOver {
  readonly kind: "takeOver";
  readonly path: CommandPath;
  /**
   * The extension answering instead of the command.
   */
  readonly extension: ExtensionDeclaration;
  readonly request: TakeOverRequest;
  readonly runOptions: RunOptionValues;
  /**
   * The values given to the options of extensions, by option key.
   */
  readonly values: Readonly<Record<string, unknown>>;
}

interface ResolutionFailure {
  readonly kind: "failure";
  /**
   * The path as far as it resolved.
   */
  readonly path: CommandPath;
  readonly errors: readonly CommandUsageError[];
  /**
   * What an extension answering the failure receives.
   */
  readonly request: TakeOverRequest;
  /**
   * The scenario the deepest command of the path as far as it resolved
   * declaring one prints for.
   */
  readonly scenario?: string;
  readonly runOptions: RunOptionValues;
  /**
   * The values given to the options of extensions, by option key.
   */
  readonly values: Readonly<Record<string, unknown>>;
}

/**
 * What an argv resolves to against a program: the invocation to run, an extension
 * taking over, or every usage error found.
 */
export type Resolution =
  | ResolvedInvocation
  | ResolvedTakeOver
  | ResolutionFailure;
