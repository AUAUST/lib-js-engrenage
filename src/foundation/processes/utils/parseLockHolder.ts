import { number, object, safeParse, string } from "valibot";

import type { LockHolder } from "#foundation/processes/types";

const holderSchema = object({
  pid: number(),
  token: string(),
  label: string(),
  started: string(),
});

/**
 * The holder a lock file's `content` names; `undefined` when it names none.
 */
export function parseLockHolder(content: string): LockHolder | undefined {
  let value: unknown;

  try {
    value = JSON.parse(content);
  } catch {
    return;
  }

  const result = safeParse(holderSchema, value);

  return result.success ? result.output : undefined;
}
