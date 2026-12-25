import { custom, exactOptional } from "valibot";

import { isFunction } from "@auaust/toolkit";

import { closedObjectSchema, declare } from "#foundation/options";
import type { HostFunctions } from "#metalbrain/config/ports";

function functionSchema<Name extends keyof HostFunctions>() {
  return exactOptional(
    custom<NonNullable<HostFunctions[Name]>>(isFunction, "Expected a function"),
  );
}

export const hostSchema = declare(
  closedObjectSchema({
    listComments: functionSchema<"listComments">(),
    lintEdit: functionSchema<"lintEdit">(),
    format: functionSchema<"format">(),
    listLinkedCheckouts: functionSchema<"listLinkedCheckouts">(),
    listLocalFiles: functionSchema<"listLocalFiles">(),
    locateCache: functionSchema<"locateCache">(),
    listFeatures: functionSchema<"listFeatures">(),
    listDirectives: functionSchema<"listDirectives">(),
    listFillers: functionSchema<"listFillers">(),
    listRuleGenerators: functionSchema<"listRuleGenerators">(),
    listDeniedPermissions: functionSchema<"listDeniedPermissions">(),
    locateExport: functionSchema<"locateExport">(),
    findGateBypass: functionSchema<"findGateBypass">(),
    listBinaryTraps: functionSchema<"listBinaryTraps">(),
    checkStop: functionSchema<"checkStop">(),
  } satisfies Record<keyof HostFunctions, unknown>),
  {
    description: "The answers only the program hosting metalbrain can give, each a function.",
    optional: {
      value: {},
    },
  },
);
