## Design criteria

Judge a design by these criteria, never by its size:

| Criterion    | Met when the design                                                                                                                             |
| ------------ | ----------------------------------------------------------------------------------------------------------------------------------------------- |
| Purpose      | Places each capability within the `purpose` or Compass of every member holding it, repository and package included                              |
| Ownership    | Gives each concern one owner placed by Project structure, and each contract one authoritative, explicit definition                              |
| Direction    | Depends only on lower layers and foundations, in no cycle, reaching a package, namespace or domain from outside only through its public surface |
| Roles        | Fits each module to its role's contract and effect level, keeping execution and each state's lifetime predictable                               |
| Simplicity   | Reads without explanation and holds no complexity its concerns do not need; several small pieces never hide a missing abstraction               |
| Anticipation | Gives the work's later items and known follow-ups the layers, splits and relationships they need before an item builds on them                  |
| Tooling      | Keeps the project's lint, type and test coverage, extends configuration from its shared source, and leaves no code the work supersedes          |

### Cost

Refines Decision protocol › Weighing a choice: a change's cost of reversal grows with each dependent the repository's checks cannot update in the same change; one in another repository costs a breaking release and a migration there.

- **A part of a package's public contract your change makes meaningless or replaces, below `1.0.0`.** First search each repository you can reach, those the planning sheet registers included, for consumers of it; an absence you could not check is no finding. None found: remove it as a breaking change your outcome states, never kept beside its replacement or as a no-op. One found: weigh removing it against keeping it by its cost.
- **Code naming a former release's name, path, format or key only to move consumers off it.** Keep or add it only when cheap, contained and worth more maintained than a changelog migration note, which may ask a consumer's agent for a one-off script; write the note when the code would rest on guessing consumers' projects.

### New structure

Structure is what Project structure places code by, each member's `purpose` and public surface included. Weigh adding or changing it against placing the code in the existing structure, by the criteria above and:

- **Root.** Giving a concern the owner or abstraction it lacks beats patching each site the gap shows in.
- **Scope.** A capability outside its host's `purpose` or Compass leaks, whatever it saves now: weigh splitting it out now against leaving it, by each option's cost and dependents; a split not worth its cost yet is prepared, the capability grouped in its own namespace reached only through its public surface.
- **Compass.** Each new member's `purpose` falls within the Compass of every member holding it.
