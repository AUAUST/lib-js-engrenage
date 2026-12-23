import type { Rule } from "eslint";

import type { Entity, EntityIndex } from "#batiment/structure";

/**
 * Creates a rule judging the files the structure places, `create` receiving the
 * entity of each and never running on others.
 */
export function defineStructureRule({
  entities,
  description,
  messages,
  hasSuggestions = false,
  create,
}: {
  entities: EntityIndex;
  description: string;
  messages: Record<string, string>;
  hasSuggestions?: boolean;
  create(context: Rule.RuleContext, entity: Entity): Rule.RuleListener;
}): Rule.RuleModule {
  return {
    meta: {
      type: "problem",
      docs: { description },
      messages,
      hasSuggestions,
      schema: [],
    },
    create(context) {
      const entity = entities.entityOf(context.filename);

      return entity === undefined ? {} : create(context, entity);
    },
  };
}
