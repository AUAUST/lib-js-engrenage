---
"@auaust/engrenage": patch
---

- Inset human output by two spaces and frame it with a blank line before and after
- Paint titles and tree group headings in human output as bold badges on a colored background
- Set tree group headings in human output apart by gap lines, each joined to its branch by a rule
- Branch every level of human trees, record IDs drawn as gray badges
- Add the optional `heading` flag and `tag` identifier to `TreeNode` and the optional `finish` method to `Printer`
- Report record kinds and categories in JSON output as heading nodes without a trailing colon, and record IDs as node tags apart from their text
