import type { Directory } from "#types/Directory.ts";

/**
 * The skill a fragment renders for: where it is installed and the files
 * its blocks may name.
 */
export interface SkillRendering {
  /**
   * Skills directory the skill is installed in.
   */
  directory: Directory;
  /**
   * The skill's name, which its directory takes.
   */
  skill: string;
  /**
   * Supporting files the skill ships.
   */
  files: readonly string[];
  /**
   * Shared files the skill may name.
   */
  shared: readonly string[];
  /**
   * Called with each shared file a block names.
   */
  onSharedFile?: ((file: string) => void) | undefined;
}
