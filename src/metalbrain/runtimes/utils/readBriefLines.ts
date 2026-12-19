const linePattern = /^(?<name>[A-Z][\w\-]*):(?<value>.*)$/v;

/**
 * The trimmed value of each of a brief's opening lines named `name`, the opening
 * lines being the `<Name>: <value>` ones before its first other line.
 */
export function readBriefLines(brief: string, name: string): readonly string[] {
  const values: string[] = [];

  for (const line of brief.split(/\r?\n/v)) {
    const groups = linePattern.exec(line)?.groups;

    if (groups === undefined) {
      break;
    }

    if (groups.name === name) {
      values.push((groups.value ?? "").trim());
    }
  }

  return values;
}
