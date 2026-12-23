import { isPlainObject } from "@auaust/toolkit";

/**
 * The plain objects `read` gives from `layers`, up to the first layer holding
 * another value, which hides every layer below it.
 */
export function takeObjects<Layer>(
  layers: readonly Layer[],
  read: (layer: Layer) => unknown,
): readonly Record<string, unknown>[] {
  const objects: Record<string, unknown>[] = [];

  for (const layer of layers) {
    const value = read(layer);

    if (!isPlainObject(value)) {
      break;
    }

    objects.push(value);
  }

  return objects;
}
