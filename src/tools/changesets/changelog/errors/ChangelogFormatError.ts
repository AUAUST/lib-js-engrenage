/**
 * A changeset summary or changelog whose structure breaks the changelog format,
 * at its 1-based `line`.
 */
export class ChangelogFormatError extends SyntaxError {
  readonly line: number;

  constructor(message: string, line: number) {
    super(`${message} (line ${line})`);

    this.name = "ChangelogFormatError";
    this.line = line;
  }
}
