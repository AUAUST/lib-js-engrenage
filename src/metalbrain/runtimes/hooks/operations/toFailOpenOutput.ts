import { inspect } from "node:util";

import { contextEvents } from "#metalbrain/runtimes/hooks/constants";
import { isText } from "#metalbrain/runtimes/hooks/utils/isText.ts";
import type { FailOpenOutput } from "#metalbrain/runtimes/types";

// @debt restates `describeThrown` of `foundation/thrown` with Node's `inspect`, kept out so the hook loads only Node builtins
function describeThrown(value: unknown): string {
  if (value instanceof Error) {
    return value.message;
  }

  return isText(value) ? value : inspect(value, { breakLength: Infinity });
}

/**
 * The Claude Code hook output failing open on `error` for the hook command line
 * `command`: the failure as `systemMessage`, also as `additionalContext` when
 * `command` names an event accepting it.
 */
export function toFailOpenOutput(
  command: readonly string[],
  error: unknown,
): FailOpenOutput {
  const reason = describeThrown(error);

  const message = `${command.join(" ")} did not run, so its checks are off: ${reason}`;

  const event = command.find((word) => {
    return contextEvents.includes(word);
  });

  return {
    systemMessage: message,
    ...(event === undefined
      ? {}
      : {
          hookSpecificOutput: {
            hookEventName: event,
            additionalContext: message,
          },
        }),
  };
}
