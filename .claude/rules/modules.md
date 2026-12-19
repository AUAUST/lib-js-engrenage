---
paths:
  - "src/**"
  - "bin/**"
  - "scripts/**"
  - "tooling/**"
  - "tests/**"
  - "package.json"
---

# Modules and steps

- Init steps create only files engrenage owns, never overwriting one, adding a tool and running its own setup command where it has one; sync targets update existing files, creating one only on a flag or config option.
- Names: `create…Step` init steps, `sync…` sync targets only, `generate…` generators, `define…Config` definers; types after their tool's concept, unprefixed.
- Declare options in `config/` with `foundation/options` declarers; `pnpm engrenage run codegen config` generates `<Name>Input`.
- Library-only behavior reads the `published` trait, never the preset.
- A function, constant or schema gets its own module only when a barrel exports it or two modules, tests included, import it.
- Type path-like arguments inline as the global `Directory`, `File`, `Glob`, or `URL` where accepted, never picked from a larger options type.
- Global types export only from the root entry.
- Bundle only `@auaust/toolkit` and Octokit, as devDependencies; list every other runtime package as a dependency or peer dependency, with its optionality.
