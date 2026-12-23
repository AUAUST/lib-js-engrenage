import { typescript, typesNode } from "#constants";
import type { Step } from "#project/steps";

export function createNodeTypesStep(): Step {
  return {
    name: typesNode,
    message: `Add ${typesNode} for the project's Node version?`,
    async isMissing({ hasDependency }) {
      return (
        (await hasDependency(typescript)) && !(await hasDependency(typesNode))
      );
    },
    async plan({ resolve, addDevDependency }) {
      const { node } = await resolve("runtime");

      await addDevDependency(typesNode, { range: `^${node}.0.0` });
    },
  };
}
