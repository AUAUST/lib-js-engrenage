import type { WordPart } from "sh-syntax";

import { startsWith } from "@auaust/toolkit/string";

export function hasTilde(parts: readonly WordPart[]) {
  const [first] = parts;

  return first?.type === "Lit" && startsWith(first.value, "~");
}
