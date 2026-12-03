import type { ReportField } from "#nexus/reports/types/ReportField";
import type { ReportText } from "#nexus/reports/types/ReportText";

/**
 * How a printer paints the parts of an entry it lays out.
 */
export interface EntryPainter {
  /**
   * Paints reported text, its spans styled as the printer chooses.
   */
  text(text: ReportText): string;
  /**
   * Paints a title: a title entry's or a table's.
   */
  heading(text: ReportText): string;
  /**
   * Paints the label of a tree node heading the group its children form.
   */
  group(text: ReportText): string;
  /**
   * Paints the label of a tree node standing for a tagged item.
   */
  item(text: ReportText): string;
  /**
   * Paints the identifier a tree node stands for.
   */
  tag(tag: string): string;
  /**
   * Lays out a node's fields as body lines `indent` columns in; absent, fields
   * print as child nodes.
   */
  body?(fields: readonly ReportField[], indent: number): string[];
  /**
   * Whether trees branch every level, headings and tags joined to their branch,
   * their children past a badge's padding.
   */
  readonly spaced: boolean;
  /**
   * Paints the marks around reported text: glyphs, bullets and durations.
   */
  mark(mark: string): string;
}
