import type { ConfigContext, ConfigKey } from "#project/config";
import type { Trait } from "#project/presets";
import type { Delegate } from "#tools/eslint/ports/Delegate.ts";
import type {
  ResolvedSections,
  RuleModule,
  ScopeReferences,
} from "#tools/eslint/types";
import type { PackageNames } from "#types";

/**
 * A lint convention: where and when it applies, and the rules it registers, built
 * from the config sections it reads.
 */
export interface Convention {
  /**
   * Whether the convention applies when the project's options leave it unset,
   * provided `traits` and `requires` allow it.
   */
  enabled: boolean;
  /**
   * Traits enabling the convention by default when any of them is active; empty
   * means no trait is needed.
   */
  traits: readonly Trait[];
  /**
   * Packages that must all be dependencies of the project for the convention
   * to apply by default.
   */
  requires: PackageNames;
  /**
   * Scopes of the files the convention lints.
   */
  files: ScopeReferences;
  /**
   * Scopes of the files excluded from `files`.
   */
  ignores: ScopeReferences;
  /**
   * Whether the convention needs type information: it gets type-aware parser
   * options, and is skipped when the `typeAware` option is off.
   */
  typeAware: boolean;
  /**
   * Severity of the convention's rule and of each delegate rule.
   */
  severity: "error" | "warn" | "info";
  /**
   * Config sections resolved before `delegates` and `rule` are called,
   * and passed to them.
   */
  sections: readonly ConfigKey[];
  /**
   * Upstream rules the convention wraps: each one is turned off and replaced by
   * its delegate, reported at the convention's severity.
   */
  delegates(
    sections: ResolvedSections,
    context: ConfigContext,
  ): readonly Delegate[];
  /**
   * The convention's own rule, registered as
   * `<prefix>/<kebab-case convention name>`, `engrenage` prefixing every
   * contributed convention.
   */
  rule?(sections: ResolvedSections, context: ConfigContext): RuleModule;
}
