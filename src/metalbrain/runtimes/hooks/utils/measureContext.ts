import type { MessageTokens } from "#metalbrain/runtimes/types/MessageTokens.ts";

/**
 * The context a message was sent with: every input token, cached or not.
 */
export function measureContext(tokens: MessageTokens): number {
  return (
    tokens.input + tokens.cacheRead + tokens.cacheWrite5m + tokens.cacheWrite1h
  );
}
