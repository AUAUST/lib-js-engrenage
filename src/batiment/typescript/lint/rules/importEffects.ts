import type { Rule } from "eslint";

import { defaultEffectLevels } from "#batiment/effects/constants";
import { defineEffectRule } from "#batiment/typescript/lint/operations/defineEffectRule.ts";
import type {
  EffectCharge,
  EffectDeclaration,
} from "#batiment/typescript/effects";
import type { LintHost } from "#batiment/typescript/lint/ports";

/**
 * @provisional Points code consumers run by importing it to an
 * effectful-evaluation role exposed as a package subpath, probing whether
 * such a subpath serves the module as well as a package entry would;
 * decided once a consumer's boot module evaluates effectfully through one
 * (AUAUST/lib-js-engrenage#1158 › Decision 1).
 */
export function importEffects(host: LintHost): Rule.RuleModule {
  return defineEffectRule({
    host,
    hasSuggestions: true,
    description: "Code of a ranked role runs only what its ceilings allow where it runs: what loading a module does against its evaluation ceiling while the module evaluates, side-effect imports included, and what invoking a binding does against the ceiling of the position invoking it, inside a function the level its effect doc tag declares, else the invocation ceiling. An effect doc tag stays within the invocation ceiling, and invoking a tagged binding costs its tag. A global the environment ranks costs its rank once invoked, and its member's rank once read, as does a ranked member path of an external binding; reading one holding a callable passes it uninvoked, left to `batiment/import-effect-hints`. A write costs a fixed level by who owns the state it changes, and reading a `let` or `var` another function declares costs `observing`, unless the reader runs only inside that function's invocations, as a local function it only calls directly, which owns that state as its declarer does. An external module nothing ranks costs the configured `packages` fallback, a module nothing resolves and a global the project declares or nothing declares the `project` fallback, and a module the environment's bundler erases costs nothing. A call the bundler replaces with static imports, wherever it stands, costs at evaluation what importing each module it loads would. What lint cannot prove passes, left to `batiment/import-effect-hints`.",
    messages: {
      load: "A module of {{role}} imports {{unit}} for its effect ({{level}} evaluation) during evaluation, above {{bound}}; raise the role's evaluation ceiling, move the import to a module evaluating at {{level}}, which the package can expose as a subpath for consumers importing it for its effect, or evaluate the target explicitly: call a function it exports, or `import()` it where it runs.",
      drop: "Drop the import: its target evaluates at {{level}}, doing nothing.",
      evaluate: "A module of {{role}} loads {{unit}} ({{level}} evaluation){{through}} during {{position}}, above {{bound}}; load only modules evaluating at {{ceiling}} or purer there, or move the import.",
      invoke: "A module of {{role}} invokes `{{binding}}` from {{unit}} ({{level}}){{through}} during {{position}}, above {{bound}}; invoke only {{ceiling}} or purer code there, or move the call.",
      read: "A module of {{role}} reads `{{binding}}` from {{unit}} ({{level}}){{through}} during {{position}}, above {{bound}}; read only {{ceiling}} or purer state there, or move the read.",
      write: "A module of {{role}} writes `{{binding}}`, changing {{unit}} ({{level}}){{through}} during {{position}}, above {{bound}}; change only state costing {{ceiling}} or purer there, or move the write.",
      declare: "A module of {{role}} tags a function, class or binding {{level}}, above its invocation ceiling ({{ceiling}}); tag it {{ceiling}} or purer, or move it to a role allowing {{level}}.",
    },
    create(context, { role, ceilings, exceeds, exceeding, bound }) {
      function charge(found: EffectCharge) {
        const cost = found.hint === undefined ? exceeding(found) : undefined;

        if (cost === undefined) {
          return;
        }

        const {
          node,
          operation,
          position,
          unit,
          binding,
          sideEffect,
          through,
        } = found;

        const level = cost.level ?? "unranked";

        context.report({
          node,
          messageId: sideEffect ? "load" : operation,
          suggest: sideEffect && level === defaultEffectLevels[0]
            ? [
                {
                  messageId: "drop",
                  data: { level },
                  fix(fixer) {
                    return fixer.remove(node);
                  },
                },
              ]
            : [],
          data: {
            role,
            position,
            ceiling: cost.ceiling,
            binding,
            unit,
            level,
            through: through === undefined ? "" : ` through \`${through}\``,
            bound: bound(found, cost.ceiling),
          },
        });
      }

      function declare({ node, level }: EffectDeclaration) {
        const ceiling = ceilings.invocation;

        if (ceiling !== undefined && exceeds(level, ceiling)) {
          context.report({
            node,
            messageId: "declare",
            data: {
              role,
              level,
              ceiling,
            },
          });
        }
      }

      return { charge, declare };
    },
  });
}
