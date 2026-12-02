/**
 * The value `text` attaches to the option `name`, as `gh` parses it:
 * `--name=value` for a long option, `-nvalue` or `-n=value` for a short one.
 */
export function readAttachedValue(
  text: string,
  name: string,
): string | undefined {
  if (name.startsWith("--")) {
    return text.startsWith(`${name}=`)
      ? text.slice(name.length + 1)
      : undefined;
  }

  return text.length > name.length && text.startsWith(name)
    ? text.slice(name.length).replace(/^=/, "")
    : undefined;
}
