import { value, type ResolvableValue } from "@auaust/toolkit";
import { values } from "@auaust/toolkit/object";

import type { ConfigContext } from "#project/config/index.ts";
import type { Convention } from "#tools/eslint/ports/Convention.ts";
import type { Delegate } from "#tools/eslint/ports/Delegate.ts";
import type { ConventionSections } from "#tools/eslint/types/ConventionSections.ts";
import type { ConventionValues } from "#tools/eslint/types/ConventionValues.ts";
import type { ResolvedSections } from "#tools/eslint/types/ResolvedSections.ts";
import type { RuleModule } from "#tools/eslint/types/RuleModule.ts";

/**
 * Creates a convention whose rule and delegates may be functions of the picked
 * `sections` values and the config context. Defaults: code files, `error`
 * severity, enabled, not type-aware.
 *
 * @experimental
 */
export function defineConvention<
  Sections extends ConventionSections = Record<never, never>,
>({
  sections,
  delegates = [],
  rule,
  files = ["files.code"],
  ignores = [],
  typeAware = false,
  severity = "error",
  enabled = true,
  traits = [],
  requires = [],
}: {
  /**
   * Config keys to resolve, by the names their values reach `rule` and
   * `delegates` under.
   */
  sections?: Sections;
  /**
   * Upstream rules the convention wraps, each turned off and replaced
   * by its delegate.
   */
  delegates?: ResolvableValue<
    readonly Delegate[],
    [ConventionValues<Sections>, ConfigContext]
  >;
  /**
   * The convention's own rule, registered as
   * `auaust/<kebab-case convention name>`.
   */
  rule?: ResolvableValue<
    RuleModule,
    [ConventionValues<Sections>, ConfigContext]
  >;
} & Partial<
  Pick<
    Convention,
    | "files"
    | "ignores"
    | "typeAware"
    | "severity"
    | "enabled"
    | "traits"
    | "requires"
  >
>): Convention {
  function resolveDelegates(
    resolved: ResolvedSections,
    context: ConfigContext,
  ): readonly Delegate[] {
    return value(delegates, resolved.pick(sections), context);
  }

  return {
    enabled,
    traits,
    requires,
    files,
    ignores,
    typeAware,
    severity,
    sections: sections === undefined ? [] : values(sections),
    delegates: resolveDelegates,
    ...(rule === undefined
      ? {}
      : {
          rule(resolved: ResolvedSections, context: ConfigContext) {
            return value(rule, resolved.pick(sections), context);
          },
        }),
  };
}
