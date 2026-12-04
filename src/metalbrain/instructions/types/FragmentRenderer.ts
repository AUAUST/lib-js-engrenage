import type { SkillRendering } from "#metalbrain/instructions/types/SkillRendering.ts";
import type { File } from "#types/File.ts";

/**
 * Renders an instruction fragment's body, read from `source`; given a skill, it
 * also fills the blocks naming the skill's supporting and shared files.
 */
export interface FragmentRenderer {
  render(body: string, source: File, skill?: SkillRendering): Promise<string>;
}
