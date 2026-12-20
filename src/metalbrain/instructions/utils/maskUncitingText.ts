import { listCodeRanges, splitFrontmatter } from "#foundation/markdown";

const comments = /<!--[\s\S]*?-->/gu;

const visible = /[^\n]/gu;

/**
 * Blanks what cites no instruction in an instruction file, keeping every offset
 * and line: its frontmatter, comments, code blocks and the `skipped` blocks.
 */
export function maskUncitingText(
  content: string,
  skipped: readonly { readonly body: string; readonly start: number }[],
): string {
  const ranges = [
    {
      start: 0,
      end: content.length - splitFrontmatter(content).body.length,
    },
    ...listCodeRanges(content).filter(({ kind }) => kind === "block"),
    ...skipped.map(({ start, body }) => {
      return { start, end: start + body.length };
    }),
  ];

  let masked = content.replaceAll(comments, (comment) => {
    return comment.replaceAll(visible, " ");
  });

  for (const { start, end } of ranges) {
    masked = (
      masked.slice(0, start) +
      masked.slice(start, end).replaceAll(visible, " ") +
      masked.slice(end)
    );
  }

  return masked;
}
