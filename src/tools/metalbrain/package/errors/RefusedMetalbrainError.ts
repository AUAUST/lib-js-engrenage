import type { Refusal } from "@auaust/nexus/surfaces";

import { engrenage } from "#constants";

/**
 * The installed metalbrain package offers engrenage no version it reads, the
 * message naming which of the two to update.
 */
export class RefusedMetalbrainError extends Error {
  override readonly name = "RefusedMetalbrainError";

  constructor({ kind, message }: Refusal) {
    super(kind === "ahead" ? `${message}, ${engrenage}` : message);
  }
}
