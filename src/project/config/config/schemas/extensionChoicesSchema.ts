import { boolean, record, string, union, type GenericSchema } from "valibot";

import type { ExtensionChoices } from "#project/config/types";

const slotChoiceSchema = union([boolean(), record(string(), boolean())]);

export const extensionChoicesSchema: GenericSchema<
  unknown,
  ExtensionChoices
> = record(string(), union([boolean(), record(string(), slotChoiceSchema)]));
