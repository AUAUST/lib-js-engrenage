import type { ReportField } from "#nexus/reports/types/ReportField";
import type { ReportText } from "#nexus/reports/types/ReportText";

/**
 * A tree node: its label, the fields forming its body and the nodes it holds.
 */
export interface TreeNode {
  readonly label: ReportText;
  readonly children: readonly TreeNode[];
  /**
   * The fields the node holds before its children.
   */
  readonly fields?: readonly ReportField[];
  /**
   * Whether the label names the group its children form, rather than an item.
   */
  readonly heading?: boolean;
  /**
   * The identifier the node stands for, printed before its label.
   */
  readonly tag?: string;
}
