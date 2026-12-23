import type { Lazy } from "#foundation/modules";
import type { Section } from "#foundation/options";
import type { ConfigResolver } from "#project/config/types/ConfigResolver.ts";
import type { KeyScope } from "#project/config/types/KeyScope.ts";

export interface KeyDeclaration<Output = unknown> extends Lazy<
  Section<Output, ConfigResolver>
> {
  readonly input?: string;
  /**
   * Where the key resolves, `scoped` by default.
   */
  readonly scope?: KeyScope;
}
