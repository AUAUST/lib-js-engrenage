import type { EntityIndex } from "#batiment/structure/apis/EntityIndex.ts";
import type { Entity } from "#batiment/structure/types";
import type { File } from "#types";

/**
 * The entity index of every scope, each scope indexed once, on first need.
 */
export interface ProjectEntityIndex {
  /**
   * Describes `file` as `EntityIndex.entityOf` does, indexing only the
   * scope holding it.
   */
  entityOf(file: File): Promise<Entity | undefined>;
  /**
   * Indexes every scope, for readers that cannot wait on a file's scope.
   */
  load(): Promise<EntityIndex>;
}
