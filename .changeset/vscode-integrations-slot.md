---
"@auaust/engrenage": minor
---

- Add the `vscode.integrations` slot, through which an extension contributes a tool's VS Code settings and recommended extensions, applied while the extension is active
- Change! the `Integration` type of `@auaust/engrenage/vscode` to `IntegrationEntry`, the `vscode.integrations` entry
  Migrate: import `IntegrationEntry` instead of `Integration`.
- Add the `IntegrationEntry`, `SettingsResolver`, `Setting`, `Settings`, `CommentSyntaxEntry`, `ToolchainEntry` and `ToolchainNeed` types to `@auaust/engrenage/extensions`
