---
"@auaust/engrenage": patch
---

- Add `rules` to namespaces and domains, in the config, `.namespace.json` and `.domain.json`: ESLint rules in the form roles take, applied to every file the member holds, sub-domains included, the innermost member winning rule by rule and all of them winning over a role's; an environment without `structure` takes them in its `.namespace.json` or, where it can state its `purpose`, in `environments.<name>`
- Add namespace fields to extensions: an entry of `batiment.contributes.fields` with `member: "namespace"` adds an option to every namespace, typed by augmenting `Batiment.NamespaceFields`, as domain fields do, and readable as `contributed` on the scope tree's namespace when it has no `structure`
