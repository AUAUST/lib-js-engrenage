import type { Lazy } from "#foundation/modules";
import type { Section } from "#foundation/options";
import type { KeyScope } from "#project/config/types/KeyScope.ts";

export interface KeyDeclaration<Output = unknown> extends Lazy<
  Section<Output>
> {
  readonly input?: string;
  /**
   * Where the key resolves, `scoped` by default.
   */
  readonly scope?: KeyScope;
}
