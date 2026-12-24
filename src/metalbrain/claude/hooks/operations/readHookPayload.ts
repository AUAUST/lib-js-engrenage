/**
 * The payload Claude Code writes to a hook's standard input.
 *
 * @throws {SyntaxError} When it is not valid JSON.
 */
export async function readHookPayload(): Promise<unknown> {
  const chunks = await Array.fromAsync(process.stdin);

  return JSON.parse(new TextDecoder().decode(Buffer.concat(chunks)));
}
