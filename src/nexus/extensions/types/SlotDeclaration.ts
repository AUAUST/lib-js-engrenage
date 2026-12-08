import type { BucketSlotDeclaration } from "#nexus/extensions/types/BucketSlotDeclaration.ts";
import type { HookSlotDeclaration } from "#nexus/extensions/types/HookSlotDeclaration.ts";
import type { ListSlotDeclaration } from "#nexus/extensions/types/ListSlotDeclaration.ts";

export type SlotDeclaration =
  | ListSlotDeclaration
  | BucketSlotDeclaration
  | HookSlotDeclaration;
