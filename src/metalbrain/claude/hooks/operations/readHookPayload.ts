import { json } from "node:stream/consumers";

/**
 * The payload Claude Code writes to a hook's standard input.
 *
 * @throws {SyntaxError} When it is not valid JSON.
 */
export function readHookPayload(): Promise<unknown> {
  return json(process.stdin);
}
