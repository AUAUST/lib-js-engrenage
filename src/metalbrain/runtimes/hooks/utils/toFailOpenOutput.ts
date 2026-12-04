import { contextEvents } from "#metalbrain/runtimes/hooks/constants.ts";
import type { FailOpenOutput } from "#metalbrain/runtimes/types/FailOpenOutput.ts";

/**
 * The Claude Code hook output failing open on `error` for the hook command line
 * `command`: the failure as `systemMessage`, also as `additionalContext` when
 * `command` names an event accepting it.
 */
export function toFailOpenOutput(
  command: readonly string[],
  error: unknown,
): FailOpenOutput {
  const reason = error instanceof Error ? error.message : String(error);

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
