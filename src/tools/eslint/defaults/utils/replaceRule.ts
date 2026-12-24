import type { Rule } from "eslint";

import { isPlainObject } from "@auaust/toolkit";
import { includes } from "@auaust/toolkit/array";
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
 * @throws {Error} No installed plugin holds `upstream`, or it declares no
 * message an ignored id names.
 */
export function replaceRule<Id extends keyof Rules & string>(
  upstream: Id,
  options?: RuleOptions<Id>,
  {
    ignoredMessages = [],
    ignoreReport,
    fix,
  }: {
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
  const rule = findUpstreamRule(upstream);

  const upstreamDefaults: readonly unknown[] = rule.meta?.defaultOptions ?? [];

  const defaults: readonly unknown[] = options ?? [];

  const defaultOptions = Array.from(
    {
      length: max(upstreamDefaults.length, defaults.length),
    },
    (_, index) => {
      return mergeOption(upstreamDefaults[index], defaults[index]);
    },
  );

  return {
    ...rule,
    meta: {
      ...rule.meta,
      defaultOptions,
      ...(fix === undefined
        ? {}
        : {
            fixable: "code",
          }),
    },
    create: wrapReports(rule, ignoredMessages, ignoreReport, fix),
  };
}
