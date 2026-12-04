import type { Label } from "#tools/github/types/Label.ts";

export interface NamedLabel extends Label {
  readonly name: string;
}
