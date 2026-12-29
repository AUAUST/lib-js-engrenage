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

- Init steps create only missing files engrenage owns, add a tool and run its setup command, if any; sync targets update files, creating one only by flag or config option.
- Names: `create…Step` init steps, `sync…` sync targets only, `generate…` generators; types after their tool's concept, unprefixed.
- Declare options with `foundation/options`; `pnpm engrenage run codegen config` generates `<Name>Input`.
- Library-only behavior reads the `published` trait, never the preset.
- A function, inline step, constant or schema leaves its module exactly when a barrel, another module or a test needs it, or its name and type make sense without its caller while its body takes thought to follow or write again.
- Type path-like arguments as the global `Directory`, `File`, `Glob`, or `URL` where accepted, never through a larger options type.
- Global types export only from the root entry.
- Bundle only `@auaust/toolkit`, a devDependency; other runtime packages are dependencies or peers, with their optionality.
