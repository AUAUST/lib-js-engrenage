import type { SkillRendering } from "#metalbrain/instructions/types";
import type { File } from "#types";

/**
 * Renders instruction fragments.
 */
export interface FragmentRenderer {
  /**
   * Renders a fragment's body, read from `source`; given a skill, it also fills
   * the blocks naming the skill's supporting and shared files.
   */
  render(body: string, source: File, skill?: SkillRendering): Promise<string>;
}
