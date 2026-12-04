// @barrel utils
export { createTagPreset } from "#project/docs/utils/createTagPreset.ts";
export { listConventionalTags } from "#project/docs/utils/listConventionalTags.ts";
export { listEffectTags } from "#project/docs/utils/listEffectTags.ts";
export { readDocTag } from "#project/docs/utils/readDocTag.ts";
export { readEffectLevel } from "#project/docs/utils/readEffectLevel.ts";
export { splitDocTag } from "#project/docs/utils/splitDocTag.ts";
// @end

// @barrel presets
export { alpha } from "#project/docs/presets/alpha.ts";
export { author } from "#project/docs/presets/author.ts";
export { beta } from "#project/docs/presets/beta.ts";
export { callback } from "#project/docs/presets/callback.ts";
export { classdesc } from "#project/docs/presets/classdesc.ts";
export { defaultTag } from "#project/docs/presets/defaultTag.ts";
export { defaultValue } from "#project/docs/presets/defaultValue.ts";
export { deprecated } from "#project/docs/presets/deprecated.ts";
export { desc } from "#project/docs/presets/desc.ts";
export { description } from "#project/docs/presets/description.ts";
export { eventProperty } from "#project/docs/presets/eventProperty.ts";
export { example } from "#project/docs/presets/example.ts";
export { experimental } from "#project/docs/presets/experimental.ts";
export { internal } from "#project/docs/presets/internal.ts";
export { license } from "#project/docs/presets/license.ts";
export { module } from "#project/docs/presets/module.ts";
export { overload } from "#project/docs/presets/overload.ts";
export { override } from "#project/docs/presets/override.ts";
export { packageDocumentation } from "#project/docs/presets/packageDocumentation.ts";
export { param } from "#project/docs/presets/param.ts";
export { privateRemarks } from "#project/docs/presets/privateRemarks.ts";
export { privateTag } from "#project/docs/presets/privateTag.ts";
export { property } from "#project/docs/presets/property.ts";
export { protectedTag } from "#project/docs/presets/protectedTag.ts";
export { provisional } from "#project/docs/presets/provisional.ts";
export { publicTag } from "#project/docs/presets/publicTag.ts";
export { readonly } from "#project/docs/presets/readonly.ts";
export { remarks } from "#project/docs/presets/remarks.ts";
export { returns } from "#project/docs/presets/returns.ts";
export { satisfies } from "#project/docs/presets/satisfies.ts";
export { sealed } from "#project/docs/presets/sealed.ts";
export { see } from "#project/docs/presets/see.ts";
export { since } from "#project/docs/presets/since.ts";
export { stable } from "#project/docs/presets/stable.ts";
export { template } from "#project/docs/presets/template.ts";
export { throws } from "#project/docs/presets/throws.ts";
export { type } from "#project/docs/presets/type.ts";
export { typedef } from "#project/docs/presets/typedef.ts";
export { typeParam } from "#project/docs/presets/typeParam.ts";
export { virtual } from "#project/docs/presets/virtual.ts";
// @end

// @barrel types
export type * from "#project/docs/types/DocBudget.ts";
export type * from "#project/docs/types/DocSignature.ts";
export type * from "#project/docs/types/DocsInput.ts";
export type * from "#project/docs/types/DocTag.ts";
export type * from "#project/docs/types/SourceDeclaration.ts";
export type * from "#project/docs/types/TagDeclaration.ts";
export type * from "#project/docs/types/TagPreset.ts";
export type * from "#project/docs/types/TagSet.ts";
// @end

// @barrel ports
export type * from "#project/docs/ports/Declarations.ts";
export type * from "#project/docs/ports/TagSetEntry.ts";
// @end

// @barrel config/schemas
export { docsSchema } from "#project/docs/config/schemas/docsSchema.ts";
export { tagDeclarationSchema } from "#project/docs/config/schemas/tagDeclarationSchema.ts";
// @end

// @barrel config/sections
export { docsSection } from "#project/docs/config/sections/docsSection.ts";
// @end
