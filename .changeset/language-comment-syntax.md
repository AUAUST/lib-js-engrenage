---
"@auaust/engrenage": minor
---

- Add the `languages.comments` slot, holding each registered language's comment syntax by its language name
- Change! Synced blocks write their markers in the comment syntax of their file's language, replacing the `blocks.syntaxes` slot
  Migrate: Contribute each entry of `blocks.syntaxes` to `languages.comments` as its language's `lineComment` or `blockComment`, registering the language through your extension's `batiment` field when no extension does.
- Add the `css`, `markdown`, `yaml`, `ignore` and `gitattributes` languages, with their comment syntax
