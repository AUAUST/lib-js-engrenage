import { Readable } from "node:stream";

import { vi } from "vitest";

/**
 * Makes `content` what each read of the process's standard input gives, until
 * the test's mocks are restored.
 */
export function writeStdin(content: string): void {
  vi.spyOn(process, "stdin", "get").mockImplementation(() => {
    return Object.assign(Readable.from([Buffer.from(content)]), {
      fd: 0 as const,
    }) as typeof process.stdin;
  });
}
