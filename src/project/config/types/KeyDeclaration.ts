import type { Lazy } from "#foundation/modules/index";
import type { Section } from "#foundation/options/index";
import type { KeyScope } from "#project/config/types/KeyScope";

export interface KeyDeclaration<Output = unknown> extends Lazy<
  Section<Output>
> {
  readonly input?: string;
  /**
   * Where the key resolves, `scoped` by default.
   */
  readonly scope?: KeyScope;
}
