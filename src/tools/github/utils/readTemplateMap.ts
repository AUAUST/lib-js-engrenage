import { isMap, type YAMLMap } from "yaml";

export function readTemplateMap(node: unknown, location: string): YAMLMap {
  if (!isMap(node)) {
    throw new Error(`The workflow template's ${location} must be a mapping`);
  }

  return node;
}
