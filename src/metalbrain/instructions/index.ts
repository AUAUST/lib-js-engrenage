// @barrel operations
export { addAgentRules } from "#metalbrain/instructions/operations/addAgentRules.ts";
export { createInstructionRegistry } from "#metalbrain/instructions/operations/createInstructionRegistry.ts";
export { getMissingRuleTemplates } from "#metalbrain/instructions/operations/getMissingRuleTemplates.ts";
export { getRegisteredTemplates } from "#metalbrain/instructions/operations/getRegisteredTemplates.ts";
export { getRuleReferences } from "#metalbrain/instructions/operations/getRuleReferences.ts";
export { getRuleTemplates } from "#metalbrain/instructions/operations/getRuleTemplates.ts";
export { getSharedFiles } from "#metalbrain/instructions/operations/getSharedFiles.ts";
export { listReferenceFiles } from "#metalbrain/instructions/operations/listReferenceFiles.ts";
export { listStaleSkillFiles } from "#metalbrain/instructions/operations/listStaleSkillFiles.ts";
export { migrateInstructionLocations } from "#metalbrain/instructions/operations/migrateInstructionLocations.ts";
export { parseInstruction } from "#metalbrain/instructions/operations/parseInstruction.ts";
export { removeReferenceBlock } from "#metalbrain/instructions/operations/removeReferenceBlock.ts";
export { resolveAgentReference } from "#metalbrain/instructions/operations/resolveAgentReference.ts";
export { syncFrontmatter } from "#metalbrain/instructions/operations/syncFrontmatter.ts";
// @end

// @barrel ports
export type * from "#metalbrain/instructions/ports";
// @end

// @barrel types
export type * from "#metalbrain/instructions/types";
// @end

// @barrel utils
export { bindAgentFillers } from "#metalbrain/instructions/utils/bindAgentFillers.ts";
export { createInstructionFile } from "#metalbrain/instructions/utils/createInstructionFile.ts";
export { createSkillFileFiller } from "#metalbrain/instructions/utils/createSkillFileFiller.ts";
export { createWordCapsFiller } from "#metalbrain/instructions/utils/createWordCapsFiller.ts";
export { filterConditionalBlocks } from "#metalbrain/instructions/utils/filterConditionalBlocks.ts";
export { formatReferenceMarker } from "#metalbrain/instructions/utils/formatReferenceMarker.ts";
export { isSkillFileReference } from "#metalbrain/instructions/utils/isSkillFileReference.ts";
export { isSupportingReference } from "#metalbrain/instructions/utils/isSupportingReference.ts";
export { listFormerReferences } from "#metalbrain/instructions/utils/listFormerReferences.ts";
export { listInstructionHints } from "#metalbrain/instructions/utils/listInstructionHints.ts";
export { listInstructionMarkers } from "#metalbrain/instructions/utils/listInstructionMarkers.ts";
export { listMentionedFiles } from "#metalbrain/instructions/utils/listMentionedFiles.ts";
export { listReferenceBlocks } from "#metalbrain/instructions/utils/listReferenceBlocks.ts";
export { listReferences } from "#metalbrain/instructions/utils/listReferences.ts";
export { relocateInstructionReference } from "#metalbrain/instructions/utils/relocateInstructionReference.ts";
export { renderFragment } from "#metalbrain/instructions/utils/renderFragment.ts";
// @end
