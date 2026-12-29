import { isMap, parseDocument, type Document } from "yaml";

/**
 * The YAML document `content` holds, its contents a mapping, or `null`
 * when it is empty.
 *
 * @throws {Error} `content` is no valid YAML or holds another value,
 * naming `source`.
 */
export function parseYamlMapping(content: string, source: string): Document {
  const document = parseDocument(content);

  if (document.errors.length > 0) {
    throw new Error(`Cannot read ${source}`, { cause: document.errors[0] });
  }

  if (document.contents !== null && !isMap(document.contents)) {
    throw new Error(`${source} must contain a YAML mapping`);
  }

  return document;
}
