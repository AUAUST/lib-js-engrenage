---
"@auaust/engrenage": minor
---

- Change! the state files of `.engrenage/` to sit in `.config/engrenage/`, and `github.json` and `word-caps.json` in `.config/metalbrain/`; sync fails, naming each move, while `.engrenage/` holds one, `engrenage link` ignores the links recorded there and `engrenage migrations` needs `--from <version>`
  Migrate:
  1. Before any `pnpm engrenage sync` or `link`, run `mkdir -p .config/engrenage .config/metalbrain`.
  2. Run `find .engrenage -name github.json -exec mv {} .config/metalbrain/ ';'`.
  3. Run `find .engrenage -name word-caps.json -exec mv {} .config/metalbrain/ ';'`.
  4. Run `find .engrenage -name '*.json' -exec mv {} .config/engrenage/ ';'`.
  5. Run `rm -r .engrenage`.
- Change! backlog sites naming a file of `.engrenage/` to fail sync once it moved
  Migrate: For each site sync names, run `pnpm metalbrain backlog relocate <old path> <new path>`, such as `.engrenage/sync.json .config/engrenage/sync.json`.
