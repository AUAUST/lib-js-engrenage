import type { Rule } from "eslint";

import { indexOf } from "@auaust/toolkit/array";

import {
  chargeEffect,
  type EffectCeilings,
  type EffectCost,
} from "#batiment/effects";
import {
  collectEffectCharges,
  type EffectCharge,
  type EffectDeclaration,
} from "#batiment/typescript/effects";
import { defineStructureRule } from "#batiment/typescript/utils/defineStructureRule.ts";
import type { LintHost } from "#batiment/typescript/lint/ports";

/**
 * Creates a rule judging the effect charges of each file of a role: `create`
 * receives the file's role, its ceilings, whether it is stateful and the
 * helpers judging against its ceilings, and returns what judges each charge
 * and each effect doc tag.
 *
 * @confined
 */
export function defineEffectRule({
  host,
  description,
  messages,
  hasSuggestions = false,
  create,
}: {
  host: LintHost;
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
}): Rule.RuleModule {
  const { root, entities, effects, effectHost } = host;

  return defineStructureRule({
    entities,
    hasSuggestions,
    description,
    messages,
    /** @effectful */
    create(context, { role, effects: ceilings, environment, contract }) {
      if (role === undefined || ceilings === undefined) {
        return {};
      }

      const unitCeilings = ceilings;
      const { levels } = effects;

      function exceeds(level: string | undefined, ceiling: string) {
        return (
          level === undefined ||
          indexOf(levels, level) > indexOf(levels, ceiling)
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

      function bound({ position, declared }: EffectCharge, ceiling: string) {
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

      // @debt each effect rule collects the file's charges anew, so linting a file with both runs the collector twice
      return collectEffectCharges({
        context,
        entities,
        effects,
        host: effectHost,
        environment,
        root,
        charge,
        declare(found) {
          declare?.(found);
        },
      });
    },
  });
}
