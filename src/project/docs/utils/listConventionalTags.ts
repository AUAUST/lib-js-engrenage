import { map } from "@auaust/toolkit/array";
import { freeze } from "@auaust/toolkit/object";

import { alpha } from "#project/docs/presets/alpha.ts";
import { author } from "#project/docs/presets/author.ts";
import { beta } from "#project/docs/presets/beta.ts";
import { callback } from "#project/docs/presets/callback.ts";
import { classdesc } from "#project/docs/presets/classdesc.ts";
import { defaultTag } from "#project/docs/presets/defaultTag.ts";
import { defaultValue } from "#project/docs/presets/defaultValue.ts";
import { deprecated } from "#project/docs/presets/deprecated.ts";
import { desc } from "#project/docs/presets/desc.ts";
import { description } from "#project/docs/presets/description.ts";
import { eventProperty } from "#project/docs/presets/eventProperty.ts";
import { example } from "#project/docs/presets/example.ts";
import { experimental } from "#project/docs/presets/experimental.ts";
import { internal } from "#project/docs/presets/internal.ts";
import { license } from "#project/docs/presets/license.ts";
import { module } from "#project/docs/presets/module.ts";
import { overload } from "#project/docs/presets/overload.ts";
import { override } from "#project/docs/presets/override.ts";
import { packageDocumentation } from "#project/docs/presets/packageDocumentation.ts";
import { param } from "#project/docs/presets/param.ts";
import { privateRemarks } from "#project/docs/presets/privateRemarks.ts";
import { privateTag } from "#project/docs/presets/privateTag.ts";
import { property } from "#project/docs/presets/property.ts";
import { protectedTag } from "#project/docs/presets/protectedTag.ts";
import { provisional } from "#project/docs/presets/provisional.ts";
import { publicTag } from "#project/docs/presets/publicTag.ts";
import { readonly } from "#project/docs/presets/readonly.ts";
import { remarks } from "#project/docs/presets/remarks.ts";
import { returns } from "#project/docs/presets/returns.ts";
import { satisfies } from "#project/docs/presets/satisfies.ts";
import { sealed } from "#project/docs/presets/sealed.ts";
import { see } from "#project/docs/presets/see.ts";
import { since } from "#project/docs/presets/since.ts";
import { stable } from "#project/docs/presets/stable.ts";
import { template } from "#project/docs/presets/template.ts";
import { throws } from "#project/docs/presets/throws.ts";
import { type } from "#project/docs/presets/type.ts";
import { typedef } from "#project/docs/presets/typedef.ts";
import { typeParam } from "#project/docs/presets/typeParam.ts";
import { virtual } from "#project/docs/presets/virtual.ts";
import type { TagDeclaration } from "#project/docs/types/TagDeclaration.ts";

const docTagPresets = freeze([
  description,
  desc,
  classdesc,
  remarks,
  module,
  packageDocumentation,
  example,
  typeParam,
  template,
  param,
  property,
  typedef,
  callback,
  type,
  satisfies,
  returns,
  throws,
  defaultTag,
  defaultValue,
  deprecated,
  see,
  author,
  since,
  license,
  privateRemarks,
  overload,
  override,
  virtual,
  sealed,
  readonly,
  internal,
  eventProperty,
  publicTag,
  privateTag,
  protectedTag,
  alpha,
  beta,
  stable,
  experimental,
  provisional,
] as const);

export function listConventionalTags(): readonly TagDeclaration[] {
  return freeze(map(docTagPresets, (preset) => preset()));
}
