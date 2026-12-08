---
"@auaust/engrenage": minor
---

- Add the `batiment` field to extensions, referencing the package's batiment language extension, whose `languages` register whether the extension is active or not
- Change! Extensions register languages through their `batiment` language extension instead of the `languages` slot
  Migrate: Move each entry of your extension's `contributes.languages` to `batiment: { name, contributes: { languages } }`.
- Change aliases to target every module language an environment selects instead of TypeScript alone
