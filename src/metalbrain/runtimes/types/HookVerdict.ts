/**
 * What a host check answers its hook event with.
 */
export type HookVerdict =
  | {
      /**
       * Refuses the action the event announces, telling the agent `reason`.
       */
      readonly decision: "deny";
      readonly reason: string;
    }
  | {
      /**
       * Adds `context` to the agent's next turn.
       */
      readonly decision: "context";
      readonly context: string;
      /**
       * Shows `context` to the user too.
       */
      readonly notify?: boolean;
    };
