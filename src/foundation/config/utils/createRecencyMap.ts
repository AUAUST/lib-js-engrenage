/**
 * Creates a map holding at most `limit` entries, dropping the least recently
 * used one beyond it.
 */
export function createRecencyMap<Key, Value>(limit: number) {
  const entries = new Map<Key, Value>();

  function set(key: Key, value: Value): void {
    entries.delete(key);
    entries.set(key, value);

    for (const oldest of entries.keys()) {
      if (entries.size <= limit) {
        return;
      }

      entries.delete(oldest);
    }
  }

  function get(key: Key): Value | undefined {
    const value = entries.get(key);

    if (value !== undefined) {
      set(key, value);
    }

    return value;
  }

  return {
    get,
    set,
    delete: (key: Key): boolean => entries.delete(key),
    clear(): void {
      entries.clear();
    },
  };
}
