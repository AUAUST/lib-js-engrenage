import type { Rule } from "eslint";

import { assemble } from "@auaust/toolkit/array";
import { getOwn } from "@auaust/toolkit/object";

import {
  chargeEffect,
  type EffectCeilings,
  type EffectCost,
} from "#batiment/effects";
import {
  collectEffectCharges,
  type EffectCharge,
  type EffectDeclaration,
} from "#tools/eslint/effects";
import { defineConvention } from "#tools/eslint/utils/defineConvention.ts";
import { defineStructureRule } from "#tools/eslint/utils/defineStructureRule.ts";
import type { Convention } from "#tools/eslint/ports";

/**
 * Creates a convention judging the effect charges of each file of a role:
 * `create` receives the file's role, its ceilings, whether it is stateful and
 * the helpers judging against its ceilings, and returns what judges each charge
 * and each effect doc tag.
 *
 * @confined
 */
export function defineEffectConvention({
  severity,
  description,
  messages,
  hasSuggestions = false,
  create,
}: {
  severity: "error" | "info";
  description: string;
  messages: Record<string, string>;
  hasSuggestions?: boolean;
  create(
    context: Rule.RuleContext,
    unit: {
      role: string;
      ceilings: EffectCeilings;
      /**
       * Whether the role's modules may keep state across calls of their exports.
       */
      stateful: boolean;
      /**
       * Whether `level` lies above `ceiling`; an unranked level does.
       */
      exceeds(level: string | undefined, ceiling: string): boolean;
      /**
       * The cost of `charge` above the ceiling it is judged against, its
       * `declared` level standing for the invocation ceiling.
       */
      exceeding(charge: EffectCharge): EffectCost | undefined;
      /**
       * How a message names the ceiling `charge` is judged against.
       */
      bound(charge: EffectCharge, ceiling: string): string;
    },
  ): {
    charge(found: EffectCharge): void;
    declare?(found: EffectDeclaration): void;
  };
}): Convention {
  return defineConvention({
    typeAware: true,
    severity,
    sections: {
      entities: "entities",
      roles: "environmentRoles",
      docs: "docs",
      globals: "environments.globals",
      execution: "environments.execution",
      tool: "build.tool",
    },
    rule: ({ entities, roles, docs, globals, execution, tool }, { root }) => {
      return defineStructureRule({
        entities,
        hasSuggestions,
        description,
        messages,
        /** @effectful */
        create(
          context,
          { namespace, role, effects: ceilings, environment, contract },
        ) {
          const environmentRoles = namespace === undefined
            ? undefined
            : getOwn(roles, namespace);

          if (
            environmentRoles === undefined ||
            role === undefined ||
            ceilings === undefined
          ) {
            return {};
          }

          const { effects } = environmentRoles;
          const unitCeilings = ceilings;
          const { levels } = effects;

          function exceeds(level: string | undefined, ceiling: string) {
            return (
              level === undefined ||
              levels.indexOf(level) > levels.indexOf(ceiling)
            );
          }

          function exceeding({
            operation,
            target,
            position,
            declared,
          }: EffectCharge): EffectCost | undefined {
            const cost = chargeEffect({
              operation,
              target,
              position,
              ceilings: declared === undefined
                ? unitCeilings
                : { ...unitCeilings, invocation: declared },
            });

            return cost !== undefined && exceeds(cost.level, cost.ceiling)
              ? cost
              : undefined;
          }

          function bound(
            { position, declared }: EffectCharge,
            ceiling: string,
          ) {
            return declared === undefined
              ? `its ${position} ceiling (${ceiling})`
              : `the level its effect doc tag declares (${ceiling})`;
          }

          const { charge, declare } = create(context, {
            role,
            ceilings,
            stateful: contract?.stateful === true,
            exceeds,
            exceeding,
            bound,
          });

          const host = environment === undefined
            ? undefined
            : getOwn(globals, environment);

          const executed = environment === undefined
            ? undefined
            : getOwn(execution, environment);

          const bundler = executed?.bundled === true && tool !== false
            ? tool
            : undefined;

          const replaced = executed?.globals === undefined
            ? undefined
            : bundler?.globals?.[executed.globals];

          // @debt each effect convention collects the file's charges anew, so linting a file with both runs the collector twice
          return collectEffectCharges({
            context,
            entities,
            effects,
            erased: bundler?.imports ?? {},
            tags: docs.tags,
            globals: assemble(
              replaced !== undefined && [replaced],
              host?.ranks,
            ),
            aliases: host?.aliases ?? [],
            root,
            charge,
            declare(found) {
              declare?.(found);
            },
          });
        },
      });
    },
  });
}
