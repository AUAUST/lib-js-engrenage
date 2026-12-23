import type { Rule } from "eslint";

import { freeze } from "@auaust/toolkit/object";

import { defineEffectRule } from "#batiment/typescript/lint/operations/defineEffectRule.ts";
import type { EffectOperation } from "#batiment/effects";
import type { EffectCharge } from "#batiment/typescript/effects";
import type { LintHost } from "#batiment/typescript/lint/ports";

const actions = freeze({
  evaluate: "loads",
  invoke: "invokes",
  read: "reads",
  write: "writes",
}) satisfies Readonly<Record<EffectOperation, string>>;

export function importEffectHints(host: LintHost): Rule.RuleModule {
  return defineEffectRule({
    host,
    description: "Hints at effects `batiment/import-effects` cannot prove: code a function or class created inside a tagged one runs above that tag, a callable binding passed or stored without being invoked whose invocation costs more than the ceiling of the code holding it, and a write to a value a call result or a reassignment hides, which would cost more than its ceiling if the state were outside its module.",
    messages: {
      escape: "A function or class created inside one tagged {{tag}} {{action}} `{{binding}}` from {{unit}} ({{level}}), above that tag, so its creator's callers may run it expecting {{tag}}; tag the created function {{level}} to state its level, or keep it within {{tag}}.",
      pass: "A module of {{role}} passes `{{binding}}` from {{unit}} without invoking it, and invoking it costs {{level}}, above {{bound}}; if what receives it invokes it, move this code to a role whose invocation ceiling allows {{level}}, else pass {{ceiling}} or purer code.",
      hidden: "A module of {{role}} writes `{{binding}}`, through {{unit}}, which a call result or a reassignment hides; changing state outside its module there costs {{level}}, above {{bound}}; write through the parameter, binding or `const` alias naming the state, or a fresh value, so its owner shows.",
    },
    create(context, { role, exceeding, bound }) {
      function charge(found: EffectCharge) {
        const { hint, node, operation, unit, binding, through } = found;

        if (hint === undefined || through !== undefined) {
          return;
        }

        const judged: EffectCharge = hint === "pass"
          ? { ...found, position: "invocation" }
          : found;

        const cost = exceeding(judged);

        if (
          cost === undefined ||
          (hint === "escape" &&
            exceeding({ ...found, declared: undefined }) !== undefined)
        ) {
          return;
        }

        context.report({
          node,
          messageId: hint,
          data: {
            role,
            tag: cost.ceiling,
            action: actions[operation],
            binding,
            unit,
            level: cost.level ?? "unranked",
            ceiling: cost.ceiling,
            bound: bound(judged, cost.ceiling),
          },
        });
      }

      return { charge };
    },
  });
}
