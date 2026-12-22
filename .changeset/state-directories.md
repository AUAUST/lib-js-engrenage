---
"@auaust/engrenage": minor
---

- Change! the state files of `.engrenage/` to sit in `.config/engrenage/`, and `github.json` and `word-caps.json` in `.config/metalbrain/`; sync fails, naming each move, while `.engrenage/` holds one
  Migrate:
  1. Run `mkdir -p .config/engrenage .config/metalbrain`.
  2. Run `find .engrenage -name github.json -exec mv {} .config/metalbrain/ ';'`.
  3. Run `find .engrenage -name word-caps.json -exec mv {} .config/metalbrain/ ';'`.
  4. Run `find .engrenage -name '*.json' -exec mv {} .config/engrenage/ ';'`.
  5. Run `rm -r .engrenage`, then `pnpm engrenage sync`.
