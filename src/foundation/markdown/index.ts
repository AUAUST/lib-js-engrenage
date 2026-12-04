// @barrel utils
export { countWords } from "#foundation/markdown/utils/countWords.ts";
export { listBlocks } from "#foundation/markdown/utils/listBlocks.ts";
export { listCodeRanges } from "#foundation/markdown/utils/listCodeRanges.ts";
export { listProseLines } from "#foundation/markdown/utils/listProseLines.ts";
export { listTableCells } from "#foundation/markdown/utils/listTableCells.ts";
export { replaceOutsideCode } from "#foundation/markdown/utils/replaceOutsideCode.ts";
export { splitFrontmatter } from "#foundation/markdown/utils/splitFrontmatter.ts";
export { splitSections } from "#foundation/markdown/utils/splitSections.ts";
export { stripCode } from "#foundation/markdown/utils/stripCode.ts";
export { stripComments } from "#foundation/markdown/utils/stripComments.ts";
// @end

// @barrel types
export type * from "#foundation/markdown/types/CodeRange.ts";
export type * from "#foundation/markdown/types/MarkdownBlock.ts";
export type * from "#foundation/markdown/types/MarkdownFrontmatter.ts";
export type * from "#foundation/markdown/types/MarkdownSection.ts";
export type * from "#foundation/markdown/types/ProseLine.ts";
export type * from "#foundation/markdown/types/TableCell.ts";
// @end
