---
"@auaust/engrenage": patch
---

- Add the `foreign` environment preset and namespace kind: an `environments` registration of that preset places a top-level namespace named after it, mapped with its purpose and passed over by every JavaScript and TypeScript check, such as `environments: { fonts: { preset: "foreign", languages: ["python"], dirs: ["fonts"] } }`
- Add the `purpose` and `debt` options of an `environments` registration, stating those of the top-level namespace it places, which its `.namespace.json` overrides
- Add the `namespace` field of an environment preset, naming the namespace kind of the top-level namespace each `environments` registration of it places
- Fix `.prettierignore` and `.gitignore` listing ignored paths inside a directory a resource's `<dir>/**` glob already ignores
