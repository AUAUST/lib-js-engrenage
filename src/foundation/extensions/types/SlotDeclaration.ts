import type { BucketSlotDeclaration } from "#foundation/extensions/types/BucketSlotDeclaration.ts";
import type { HookSlotDeclaration } from "#foundation/extensions/types/HookSlotDeclaration.ts";
import type { ListSlotDeclaration } from "#foundation/extensions/types/ListSlotDeclaration.ts";

export type SlotDeclaration =
  | ListSlotDeclaration
  | BucketSlotDeclaration
  | HookSlotDeclaration;
