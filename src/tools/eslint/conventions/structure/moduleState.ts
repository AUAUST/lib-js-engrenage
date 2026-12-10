import { defineEffectConvention } from "#tools/eslint/operations/defineEffectConvention.ts";
import type { EffectCharge } from "#tools/eslint/effects";

const moduleStates: ReadonlySet<string> = new Set([
  "unit-private",
  "unit-shared",
]);

export default defineEffectConvention({
  severity: "error",
  description: "Only a module of a `stateful` role keeps state across calls of its exports: once they are invoked, it writes state its module declares, assigning a module-level binding or a member of the value it holds, or calling a method changing a built-in collection it holds in place. State a module writes only while it evaluates, such as a registry it builds, passes in every role.",
  messages: {
    state: "A module of {{role}} writes `{{binding}}`, changing {{unit}} once its exports are invoked, so it keeps state across their calls; move the state into a module of a `stateful` role such as `services`, hold a memo cache through a helper such as `memoize` from `@auaust/toolkit/function`, or build the state while the module evaluates.",
  },
  create(context, { role, stateful }) {
    function charge({
      node,
      operation,
      position,
      target,
      binding,
      unit,
      hint,
    }: EffectCharge) {
      if (
        stateful ||
        hint !== undefined ||
        operation !== "write" ||
        position !== "invocation" ||
        !("state" in target) ||
        !moduleStates.has(target.state)
      ) {
        return;
      }

      context.report({
        node,
        messageId: "state",
        data: {
          role,
          binding,
          unit,
        },
      });
    }

    return { charge };
  },
});
