import type { Rule } from "eslint";

import { isPlainObject, once } from "@auaust/toolkit";
import { from, includes } from "@auaust/toolkit/array";
import { max } from "@auaust/toolkit/math";
import { create, entries } from "@auaust/toolkit/object";

import { findUpstreamRule } from "#tools/eslint/defaults/utils/findUpstreamRule.ts";
import type {
  ReportDescriptor,
  RuleOptions,
} from "#tools/eslint/defaults/types";
import type { RuleModule, Rules } from "#tools/eslint/types";

function mergeOption(defaults: unknown, override: unknown): unknown {
  if (override === undefined) {
    return defaults;
  }

  if (!isPlainObject(defaults) || !isPlainObject(override)) {
    return override;
  }

  const merged: Record<string, unknown> = {
    ...defaults,
  };

  for (const [key, value] of entries(override)) {
    merged[key] = mergeOption(defaults[key], value);
  }

  return merged;
}

function mergeOptions(
  upstream: readonly unknown[] = [],
  options: readonly unknown[] = [],
): unknown[] {
  return from({ length: max(upstream.length, options.length) }, (_, index) => {
    return mergeOption(upstream[index], options[index]);
  });
}

function wrapReports(
  rule: RuleModule,
  ignoredMessages: readonly string[],
  ignoreReport?: (
    descriptor: ReportDescriptor,
    context: Rule.RuleContext,
  ) => boolean,
  fix?: (
    descriptor: ReportDescriptor,
    context: Rule.RuleContext,
  ) => Rule.ReportFixer | null,
): RuleModule["create"] {
  for (const messageId of ignoredMessages) {
    if (rule.meta?.messages?.[messageId] === undefined) {
      throw new Error(`Unknown message "${messageId}" to ignore`);
    }
  }

  if (
    ignoredMessages.length === 0 &&
    ignoreReport === undefined &&
    fix === undefined
  ) {
    return rule.create;
  }

  return (context) => {
    return rule.create(
      create(context, {
        report: {
          value(descriptor: ReportDescriptor) {
            if (
              ("messageId" in descriptor &&
                includes(ignoredMessages, descriptor.messageId)) ||
              ignoreReport?.(descriptor, context) === true
            ) {
              return;
            }

            context.report(
              fix === undefined
                ? descriptor
                : {
                    ...descriptor,
                    fix: fix(descriptor, context),
                  },
            );
          },
        },
      }),
    );
  };
}

/**
 * Creates engrenage's rule in place of the `upstream` one: `options`, deeply
 * merged over its defaults, become its default options, and its reports and
 * fixes may be filtered.
 *
 * @throws {Error} On first use, no installed plugin holds `upstream`, or it
 * declares no message an ignored id names.
 */
export function replaceRule<Id extends keyof Rules & string>(
  upstream: Id,
  options?: RuleOptions<Id>,
  {
    typeAware = false,
    ignoredMessages = [],
    ignoreReport,
    fix,
  }: {
    /**
     * Whether the rule reads types under `options`.
     */
    typeAware?: boolean;
    /**
     * Message ids whose reports are dropped.
     */
    ignoredMessages?: readonly string[];
    /**
     * Drops the reports for which it returns `true`.
     */
    ignoreReport?(
      descriptor: ReportDescriptor,
      context: Rule.RuleContext,
    ): boolean;
    /**
     * Replaces the fix of every kept report, `null` removing it.
     */
    fix?(
      descriptor: ReportDescriptor,
      context: Rule.RuleContext,
    ): Rule.ReportFixer | null;
  } = {},
): RuleModule {
  const read = once(() => {
    const rule = findUpstreamRule(upstream);

    return {
      meta: rule.meta ?? {},
      create: wrapReports(rule, ignoredMessages, ignoreReport, fix),
    };
  });

  // @debt ESLint types a rule's `docs` without the `requiresTypeChecking` field typescript-eslint established
  const docs: object = {
    requiresTypeChecking: typeAware,
    get description() {
      return read().meta.docs?.description;
    },
    get url() {
      return read().meta.docs?.url;
    },
  };

  return {
    meta: {
      docs,
      get type() {
        return read().meta.type;
      },
      get schema() {
        return read().meta.schema;
      },
      get messages() {
        return read().meta.messages ?? {};
      },
      get defaultOptions() {
        return mergeOptions(read().meta.defaultOptions, options);
      },
      get fixable() {
        return fix === undefined ? read().meta.fixable : "code";
      },
      get hasSuggestions() {
        return read().meta.hasSuggestions;
      },
      get deprecated() {
        return read().meta.deprecated;
      },
    },
    create(context) {
      return read().create(context);
    },
  };
}
